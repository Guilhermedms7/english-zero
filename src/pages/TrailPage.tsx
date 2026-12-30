import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, Check, Compass, Flame, Layers, Lock, Play, RotateCcw, Target, Trophy, Volume2, Zap } from 'lucide-react';
import { MODULE_META, STATS, lessonKey } from '../data/curriculum';
import { loadModule } from '../data/content';
import { useProgress } from '../context/ProgressContext';
import { buildQueue, isNew, streakDays, todayISO } from '../lib/core';
import { SECTIONS, nextStep, sectionPath, sectionProgress } from '../lib/trail';
import { speak } from '../services/speech';
import type { ReviewGrade, VocabItem } from '../types';

/**
 * Tela inicial — tema escuro neutro, limpo e editorial.
 * Coluna principal: hero calmo + seções do curso (atual em card completo,
 * bloqueadas em linha compacta com prévia).
 * Painel lateral: revisão rápida (flashcard real do SRS) e atalhos.
 * Só visual/organização — lógica, dados e rotas são os mesmos.
 */
export default function TrailPage() {
  const { progress } = useProgress();
  const next = nextStep(progress);
  const lessonsDone = progress.completedLessons.length;
  const lessonsPct = Math.round((lessonsDone / STATS.lessons) * 1000) / 10;
  const currentSection = next?.section;
  const [nextWhere, nextTitle] = next ? next.label.split(' — ') : [null, null];
  const streak = streakDays(progress.studyDays);
  const todayXp = progress.xpByDay[todayISO()] ?? 0;

  return (
    <div className="mx-auto max-w-[1200px] px-4 pb-28 pt-6 sm:px-6 md:pb-12">
      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
        {/* ── Coluna principal ─────────────────────────────── */}
        <div className="min-w-0">
          <section aria-label="Continuar estudando" className="ez-card ez-hero p-5 sm:p-8">
            <p className="ez-seal tracking-[0.14em]">Do zero ao B2 · teoria em português</p>
            <h1 className="mt-4 text-4xl font-bold tracking-tight text-[var(--ez-text)]">english-zero</h1>
            <p className="mt-2.5 max-w-xl leading-relaxed text-[var(--ez-muted)]">
              {STATS.modules} módulos • {STATS.lessons} lições • {STATS.vocab.toLocaleString('pt-BR')} palavras
              com áudio — sem ser cobrado por nada que ainda não foi ensinado.
            </p>

            <div className="mt-8">
              <div className="flex items-baseline justify-between gap-4 text-sm">
                <span className="min-w-0 text-[var(--ez-muted)]">Progresso geral do curso</span>
                <span className="shrink-0 tabular-nums text-[var(--ez-muted)]">
                  {lessonsDone} / {STATS.lessons} lições concluídas
                </span>
              </div>
              <div className="ez-progress mt-2.5" role="progressbar" aria-valuenow={lessonsDone}
                aria-valuemin={0} aria-valuemax={STATS.lessons} aria-label="Lições concluídas">
                <div className="ez-progress-fill" style={{ width: `${Math.max(lessonsPct, lessonsDone > 0 ? 1 : 0)}%` }} />
              </div>
            </div>

            <p className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm font-medium text-[var(--ez-muted)]">
              <span className="inline-flex items-center gap-1.5"><Zap size={15} className="text-yellow-400" aria-hidden /> {progress.xp.toLocaleString('pt-BR')} XP acumulados</span>
              <span className="inline-flex items-center gap-1.5"><Flame size={15} className="text-amber-500" aria-hidden /> {streak} {streak === 1 ? 'dia seguido' : 'dias seguidos'}</span>
              <span className="inline-flex items-center gap-1.5"><Target size={15} className="text-[var(--ez-accent-light)]" aria-hidden /> Meta de hoje: {todayXp}/{progress.settings.dailyGoalXp} XP</span>
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-3">
              {next ? (
                <>
                  <Link to={next.to} className="ez-btn-primary px-7 py-3.5 shadow-[0_8px_24px_rgb(79_70_229/0.35)]">
                    <Play size={18} fill="currentColor" aria-hidden /> Continuar lição
                  </Link>
                  <p className="min-w-0">
                    <span className="block text-[11px] font-semibold uppercase tracking-wider text-[var(--ez-muted)]">
                      {nextWhere}
                    </span>
                    <span className="mt-0.5 block font-medium text-[var(--ez-text)]">{nextTitle}</span>
                  </p>
                </>
              ) : (
                <>
                  <Link to={sectionPath('A1')} className="ez-btn-primary">Revisar desde o A1</Link>
                  <p className="text-[var(--ez-muted)]">Curso concluído — revise quando quiser.</p>
                </>
              )}
            </div>
          </section>

          <section aria-label="Seções do curso" className="mt-10">
            <div className="flex items-end justify-between gap-4">
              <div>
                <h2 className="text-xl font-semibold tracking-tight text-[var(--ez-text)]">Seções do curso</h2>
                <p className="mt-1 text-sm text-[var(--ez-muted)]">Escolha uma seção para explorar o mapa de módulos.</p>
              </div>
              <p className="shrink-0 text-sm text-[var(--ez-muted)]">4 níveis CEFR</p>
            </div>

            <div className="mt-5 flex flex-col gap-4">
              {SECTIONS.map((s) => {
                const p = sectionProgress(progress, s.id);
                const step = nextStep(progress, s.id);
                const locked = s.id !== 'A1' && !progress.sectionUnlocks.includes(s.id)
                  && !progress.settings.unlockAll && p.done === 0;
                const isCurrent = s.id === currentSection && !p.complete;

                if (locked) {
                  return (
                    <article key={s.id} className="ez-card flex items-center justify-between gap-3 px-5 py-5 opacity-70 sm:gap-4 sm:px-6">
                      <div className="min-w-0">
                        <p className="flex flex-wrap items-center gap-x-3 gap-y-1">
                          <span className="ez-section-label">Seção {s.num} · {s.id}</span>
                          <span className="inline-flex items-center gap-1.5 text-xs text-[var(--ez-muted)]">
                            <Lock size={13} strokeWidth={1.7} aria-hidden /> Bloqueada
                          </span>
                        </p>
                        <h3 className="mt-2 font-semibold text-[var(--ez-text)]">{s.title}</h3>
                        <p className="mt-1 truncate text-sm tabular-nums text-[var(--ez-muted)]">
                          {p.modulesDone}/{p.modulesTotal} módulos · {s.desc}
                        </p>
                      </div>
                      <Link to={sectionPath(s.id)} className="ez-btn-quiet ez-btn-sm shrink-0">
                        Prévia <ArrowRight size={15} strokeWidth={1.7} aria-hidden />
                      </Link>
                    </article>
                  );
                }

                return (
                  <article key={s.id} className="ez-card p-5 sm:p-6">
                    <div className="flex items-start justify-between gap-4">
                      <p className="flex flex-wrap items-center gap-x-3 gap-y-1">
                        <span className="ez-section-label">Seção {s.num} · {s.id}</span>
                        {isCurrent && (
                          <span className="ez-current-seal">Você está aqui</span>
                        )}
                        {p.complete && (
                          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-grape-500 dark:text-grape-300">
                            <Check size={14} strokeWidth={1.7} aria-hidden /> Seção concluída
                          </span>
                        )}
                      </p>
                      <span className="shrink-0 text-2xl font-bold tabular-nums text-[var(--ez-text)]">{p.pct}%</span>
                    </div>
                    <h3 className="mt-3 text-lg font-semibold text-[var(--ez-text)]">{s.title}</h3>
                    <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-[var(--ez-muted)]">{s.desc}</p>
                    <div className="ez-progress mt-5" role="progressbar" aria-valuenow={p.done}
                      aria-valuemin={0} aria-valuemax={p.total} aria-label={`Progresso da seção ${s.id}`}>
                      <div className="ez-progress-fill" style={{ width: `${p.pct}%` }} />
                    </div>
                    <p className="mt-2.5 text-sm tabular-nums text-[var(--ez-muted)]">
                      {p.modulesDone} de {p.modulesTotal} módulos concluídos · {p.done} de {p.total} passos
                    </p>
                    <div className="mt-5 flex flex-wrap items-center gap-3">
                      {step && (
                        <Link to={step.to} className="ez-btn-primary ez-btn-sm">Continuar</Link>
                      )}
                      <Link to={sectionPath(s.id)} className="ez-btn-quiet ez-btn-sm">
                        Abrir seção <ArrowRight size={15} strokeWidth={1.7} aria-hidden />
                      </Link>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>

          <footer className="mt-10 border-t border-[var(--ez-border)] pt-6 text-sm leading-relaxed text-[var(--ez-muted)]">
            <p>
              O english-zero cobre o núcleo do A1 ao B2 do Quadro Europeu (CEFR) — gramática, vocabulário de alta
              frequência, escuta, leitura, escrita guiada e fala com feedback do navegador. Não é um curso oficial
              nem garante nota em exame: é um caminho completo, do zero à independência, sem cobrar nada que ainda
              não foi ensinado.
            </p>
          </footer>
        </div>

        {/* ── Painel lateral ───────────────────────────────── */}
        <aside className="flex min-w-0 flex-col gap-6 lg:sticky lg:top-20">
          <QuickReview />

          <section aria-label="Outras ferramentas" className="ez-card p-5 sm:p-6">
            <h2 className="text-base font-semibold text-[var(--ez-text)]">Atalhos de prática</h2>
            <ul className="mt-2 flex flex-col text-sm">
              {[
                { to: '/diagnostico', label: 'Diagnóstico: onde começo?', icon: Compass },
                { to: '/leitura', label: 'Leitura e escuta graduadas', icon: BookOpen },
                { to: '/simulado', label: 'Simulados A1–B2', icon: Trophy },
              ].map(({ to, label, icon: Icon }) => (
                <li key={to} className="border-t border-[var(--ez-border)] first:border-t-0">
                  <Link to={to} className="ez-row-link">
                    <span className="inline-flex items-center gap-2.5">
                      <Icon size={17} strokeWidth={1.7} className="text-[var(--ez-accent-light)]" aria-hidden /> {label}
                    </span>
                    <ArrowRight size={15} strokeWidth={1.7} aria-hidden />
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        </aside>
      </div>
    </div>
  );
}

/**
 * Revisão rápida: um flashcard real da fila do SRS (vencidos primeiro,
 * depois novos dentro do teto diário — mesma buildQueue da página de
 * flashcards). Clicar no cartão vira; responder (Lembrei/Não lembrei) e
 * tocar em Próximo usa gradeCard, então o agendamento é idêntico ao da
 * revisão completa. Só carrega o módulo do cartão atual.
 */
function QuickReview() {
  const { progress, gradeCard } = useProgress();
  const [pos, setPos] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [grade, setGrade] = useState<ReviewGrade | null>(null);
  const [card, setCard] = useState<(VocabItem & { id: string }) | null>(null);

  // IDs aprendidos a partir do índice leve (mesmo formato da página de flashcards).
  const learnedIds = useMemo(() => MODULE_META.flatMap((mod) =>
    mod.vocabRefs
      .filter(([, lesson]) => progress.completedLessons.includes(lessonKey(mod.id, lesson - 1)))
      .map(([en]) => `${mod.id}:${en.toLowerCase()}`),
  ), [progress.completedLessons]);

  // Fila fotografada na abertura: responder não reembaralha a sessão.
  const queue = useMemo(() => buildQueue(learnedIds, progress.srs, {
    newLimit: progress.settings.newCardsPerDay,
    introducedToday: progress.newCardsDay === todayISO() ? progress.newCardsCount : 0,
  }), [learnedIds]); // eslint-disable-line react-hooks/exhaustive-deps

  const currentId = queue[pos];
  useEffect(() => {
    setCard(null);
    if (!currentId) return;
    let alive = true;
    const [moduleId, ...rest] = currentId.split(':');
    const en = rest.join(':');
    loadModule(moduleId).then((mod) => {
      if (!alive || !mod) return;
      const item = mod.vocab.find((v) => v.en.toLowerCase() === en);
      if (item) setCard({ ...item, id: currentId });
    }).catch(() => { /* sem cartão, o restante da home continua de pé */ });
    return () => { alive = false; };
  }, [currentId]);

  const nextCard = () => {
    if (!card || !grade) return;
    gradeCard(card.id, grade, isNew(progress.srs[card.id]));
    setGrade(null);
    setRevealed(false);
    setPos(pos + 1);
  };

  return (
    <section aria-label="Revisão rápida" className="ez-card p-5 sm:p-6">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-base font-semibold text-[var(--ez-text)]">Revisão rápida</h2>
        <Link to="/flashcards" className="ez-link inline-flex items-center gap-1 text-sm">
          Ver deck <ArrowRight size={14} strokeWidth={1.7} aria-hidden />
        </Link>
      </div>

      {learnedIds.length === 0 ? (
        <>
          <p className="mt-3 text-sm leading-relaxed text-[var(--ez-muted)]">
            Conclua a primeira lição e os cartões de revisão aparecem aqui.
          </p>
          <Link to="/licao/m01/1" className="ez-btn-quiet ez-btn-sm mt-4">Começar a lição 1</Link>
        </>
      ) : !currentId ? (
        <>
          <p className="mt-3 text-sm leading-relaxed text-[var(--ez-muted)]">
            {pos > 0 ? `Você revisou ${pos} ${pos === 1 ? 'cartão' : 'cartões'}. ` : ''}
            Revisão do dia completa — volte amanhã para os próximos vencimentos.
          </p>
          <Link to="/flashcards" className="ez-link mt-3 inline-flex items-center gap-1.5 text-sm">
            <RotateCcw size={14} strokeWidth={1.7} aria-hidden /> Praticar tudo nos flashcards
          </Link>
        </>
      ) : !card ? (
        <p className="mt-3 text-sm text-[var(--ez-muted)]" aria-hidden>…</p>
      ) : (
        <>
          <div className="relative mt-4">
            <button type="button" onClick={() => setRevealed(true)} disabled={revealed}
              aria-label={revealed ? undefined : 'Virar cartão'}
              className="block w-full rounded-2xl border border-[var(--ez-border)] bg-[var(--ez-inner)] px-5 py-7 text-center transition-colors enabled:hover:border-[var(--ez-accent)]">
              <span className="block text-[11px] font-semibold uppercase tracking-wider text-[var(--ez-muted)]">
                {revealed ? 'Português' : 'Inglês · clique para virar'}
              </span>
              {revealed ? (
                <>
                  <span className="mt-3 block text-2xl font-semibold text-[var(--ez-text)]">{card.pt}</span>
                  <span lang="en" className="mt-1.5 block text-sm text-[var(--ez-muted)]">{card.en}</span>
                  {card.exampleEn && (
                    <span lang="en" className="mt-3 block text-sm italic text-[var(--ez-muted)]">{card.exampleEn}</span>
                  )}
                </>
              ) : (
                <>
                  <span lang="en" className="mt-3 block text-2xl font-semibold text-[var(--ez-text)]">{card.en}</span>
                  {card.ipa && <span className="mt-1.5 block text-sm text-[var(--ez-muted)]">{card.ipa}</span>}
                </>
              )}
            </button>
            <button type="button" aria-label={`Ouvir ${card.en}`}
              className="absolute right-3 top-3 rounded-full p-2 text-[var(--ez-muted)] transition-colors hover:text-[var(--ez-accent)]"
              onClick={() => speak(card.en, { voice: progress.settings.voice, rate: progress.settings.rate })}>
              <Volume2 size={17} strokeWidth={1.6} aria-hidden />
            </button>
          </div>

          {revealed && (
            <div className="mt-4 grid grid-cols-2 gap-2" role="group" aria-label="Você lembrou?">
              <button type="button" aria-pressed={grade === 'again'} onClick={() => setGrade('again')}
                className={`ez-btn-sm rounded-xl border px-4 py-2.5 text-sm font-medium transition-colors ${grade === 'again'
                  ? 'border-[var(--ez-accent)] bg-[var(--ez-accent-soft)] text-[var(--ez-text)]'
                  : 'border-[var(--ez-border)] text-[var(--ez-muted)] hover:text-[var(--ez-text)]'}`}>
                Não lembrei
              </button>
              <button type="button" aria-pressed={grade === 'good'} onClick={() => setGrade('good')}
                className={`ez-btn-sm rounded-xl border px-4 py-2.5 text-sm font-medium transition-colors ${grade === 'good'
                  ? 'border-[var(--ez-accent)] bg-[var(--ez-accent-soft)] text-[var(--ez-text)]'
                  : 'border-[var(--ez-border)] text-[var(--ez-muted)] hover:text-[var(--ez-text)]'}`}>
                Lembrei
              </button>
            </div>
          )}

          <div className="mt-4 flex items-center justify-between gap-3">
            <span className="inline-flex items-center gap-1.5 text-xs tabular-nums text-[var(--ez-muted)]">
              <Layers size={13} strokeWidth={1.7} aria-hidden /> {pos + 1} de {queue.length}
            </span>
            <button type="button" onClick={nextCard} disabled={!grade}
              className="ez-btn-quiet ez-btn-sm disabled:cursor-not-allowed disabled:opacity-40">
              Próximo <ArrowRight size={15} strokeWidth={1.7} aria-hidden />
            </button>
          </div>
        </>
      )}
    </section>
  );
}
