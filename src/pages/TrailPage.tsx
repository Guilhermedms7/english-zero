import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Check, Flame, Layers, RotateCcw, Volume2 } from 'lucide-react';
import { MODULE_META, STATS, lessonKey } from '../data/curriculum';
import { loadModule } from '../data/content';
import { useProgress } from '../context/ProgressContext';
import { buildQueue, isNew, streakDays, todayISO } from '../lib/core';
import { SECTIONS, nextStep, sectionPath, sectionProgress } from '../lib/trail';
import { speak } from '../services/speech';
import type { ReviewGrade, VocabItem } from '../types';

/**
 * Tela inicial — tema escuro neutro, limpo e editorial.
 * Coluna principal: hero enxuto + seções do curso.
 * Painel lateral: meta diária e revisão rápida (flashcard real do SRS).
 * Só visual/organização — lógica, dados e rotas são os mesmos.
 */
export default function TrailPage() {
  const { progress } = useProgress();
  const next = nextStep(progress);
  const streak = streakDays(progress.studyDays);
  const todayXp = progress.xpByDay[todayISO()] ?? 0;
  const goal = progress.settings.dailyGoalXp;
  const goalPct = Math.min(100, Math.round((todayXp / Math.max(1, goal)) * 100));
  const lessonsDone = progress.completedLessons.length;
  const lessonsPct = Math.round((lessonsDone / STATS.lessons) * 1000) / 10;

  return (
    <div className="mx-auto max-w-[1200px] px-4 pb-28 pt-6 sm:px-6 md:pb-12">
      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
        {/* ── Coluna principal ─────────────────────────────── */}
        <div className="min-w-0">
          <section aria-label="Continuar estudando" className="ez-card p-6 sm:p-8">
            <h1 className="text-3xl font-semibold tracking-tight text-[var(--ez-text)]">english-zero</h1>
            <p className="mt-1.5 text-[var(--ez-muted)]">Do zero ao B2 · teoria em português</p>

            <div className="mt-7">
              <div className="flex items-baseline justify-between text-sm">
                <span className="text-[var(--ez-muted)]">Progresso do curso</span>
                <span className="tabular-nums text-[var(--ez-text)]">
                  {lessonsDone}/{STATS.lessons} lições
                </span>
              </div>
              <div className="ez-progress mt-2" role="progressbar" aria-valuenow={lessonsDone}
                aria-valuemin={0} aria-valuemax={STATS.lessons} aria-label="Lições concluídas">
                <div className="ez-progress-fill" style={{ width: `${Math.max(lessonsPct, lessonsDone > 0 ? 1 : 0)}%` }} />
              </div>
            </div>

            <dl className="mt-7 grid grid-cols-3 gap-4 border-t border-[var(--ez-border)] pt-5">
              {[
                { label: 'XP', value: progress.xp.toLocaleString('pt-BR') },
                { label: 'Ofensiva', value: `${streak} ${streak === 1 ? 'dia' : 'dias'}` },
                { label: 'Lições', value: `${lessonsDone} de ${STATS.lessons}` },
              ].map(({ label, value }) => (
                <div key={label}>
                  <dt className="text-xs uppercase tracking-wide text-[var(--ez-muted)]">{label}</dt>
                  <dd className="mt-1 text-xl font-semibold tabular-nums text-[var(--ez-text)]">{value}</dd>
                </div>
              ))}
            </dl>

            <div className="mt-7 border-t border-[var(--ez-border)] pt-6">
              <p className="text-sm text-[var(--ez-muted)]">
                {next ? next.label : 'Curso concluído — revise quando quiser.'}
              </p>
              {next ? (
                <Link to={next.to} className="ez-btn-primary mt-3">
                  Continuar lição <ArrowRight size={18} aria-hidden />
                </Link>
              ) : (
                <Link to={sectionPath('A1')} className="ez-btn-primary mt-3">
                  Revisar desde o A1 <ArrowRight size={18} aria-hidden />
                </Link>
              )}
            </div>
          </section>

          <section aria-label="Seções do curso" className="mt-8">
            <h2 className="text-xl font-semibold tracking-tight text-[var(--ez-text)]">Seções do curso</h2>
            <p className="mt-1 text-sm text-[var(--ez-muted)]">Escolha uma seção para ver os módulos dela.</p>
            <div className="mt-5 flex flex-col gap-5">
              {SECTIONS.map((s) => {
                const p = sectionProgress(progress, s.id);
                const step = nextStep(progress, s.id);
                const locked = s.id !== 'A1' && !progress.sectionUnlocks.includes(s.id)
                  && !progress.settings.unlockAll && p.done === 0;
                return (
                  <article key={s.id} className="ez-card p-6">
                    <div className="flex items-start justify-between gap-4">
                      <div className="min-w-0">
                        <p className="text-xs font-semibold uppercase tracking-wider text-[var(--ez-accent)]">
                          Seção {s.num} · {s.id}
                        </p>
                        <h3 className="mt-1.5 text-lg font-semibold text-[var(--ez-text)]">{s.title}</h3>
                      </div>
                      <span className="shrink-0 text-sm tabular-nums text-[var(--ez-muted)]">{p.pct}%</span>
                    </div>
                    <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[var(--ez-muted)]">{s.desc}</p>
                    <div className="ez-progress mt-4" role="progressbar" aria-valuenow={p.done}
                      aria-valuemin={0} aria-valuemax={p.total} aria-label={`Progresso da seção ${s.id}`}>
                      <div className="ez-progress-fill" style={{ width: `${p.pct}%` }} />
                    </div>
                    <p className="mt-2.5 text-sm tabular-nums text-[var(--ez-muted)]">
                      {p.modulesDone} de {p.modulesTotal} módulos concluídos · {p.done} de {p.total} passos (lições + diálogos)
                    </p>
                    <div className="mt-5 flex flex-wrap items-center gap-3">
                      {step && !locked && (
                        <Link to={step.to} className="ez-btn-primary ez-btn-sm">
                          Continuar <ArrowRight size={16} aria-hidden />
                        </Link>
                      )}
                      <Link to={sectionPath(s.id)} className="ez-btn-quiet ez-btn-sm">
                        Abrir seção <ArrowRight size={16} aria-hidden />
                      </Link>
                      {locked && (
                        <Link to={`/desbloquear/${s.id.toLowerCase()}`} className="ez-link text-sm">
                          Fazer a prova para desbloquear
                        </Link>
                      )}
                      {p.complete && (
                        <span className="inline-flex items-center gap-1.5 text-sm font-medium text-emerald-500">
                          <Check size={16} aria-hidden /> Seção concluída
                        </span>
                      )}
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
          <section aria-label="Meta diária" className="ez-card p-6">
            <h2 className="text-base font-semibold text-[var(--ez-text)]">Meta diária</h2>
            <div className="mt-4 flex items-center gap-5">
              <GoalRing pct={goalPct} />
              <div className="min-w-0">
                <p className="text-2xl font-semibold tabular-nums text-[var(--ez-text)]">
                  {todayXp}<span className="text-base font-normal text-[var(--ez-muted)]">/{goal} XP</span>
                </p>
                <p className="mt-1 text-sm text-[var(--ez-muted)]">
                  {todayXp >= goal ? 'Meta de hoje batida. Bom trabalho.' : `Faltam ${goal - todayXp} XP para a meta de hoje.`}
                </p>
                <p className="mt-2 inline-flex items-center gap-1.5 text-sm text-[var(--ez-muted)]">
                  <Flame size={15} className="text-orange-400" aria-hidden />
                  Ofensiva de {streak} {streak === 1 ? 'dia' : 'dias'}
                </p>
              </div>
            </div>
          </section>

          <QuickReview />

          <section aria-label="Outras ferramentas" className="ez-card p-6">
            <h2 className="text-base font-semibold text-[var(--ez-text)]">Também por aqui</h2>
            <ul className="mt-3 flex flex-col text-sm">
              {[
                { to: '/diagnostico', label: 'Diagnóstico: onde começo?' },
                { to: '/leitura', label: 'Leitura e escuta graduadas' },
                { to: '/simulado', label: 'Simulados A1–B2' },
              ].map(({ to, label }) => (
                <li key={to} className="border-t border-[var(--ez-border)] first:border-t-0">
                  <Link to={to} className="ez-row-link">
                    {label} <ArrowRight size={15} aria-hidden />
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

/** Anel de progresso da meta diária (SVG, accent índigo). */
function GoalRing({ pct }: { pct: number }) {
  const r = 30;
  const c = 2 * Math.PI * r;
  return (
    <div className="relative h-[76px] w-[76px] shrink-0" role="progressbar" aria-valuenow={pct}
      aria-valuemin={0} aria-valuemax={100} aria-label="Meta diária">
      <svg viewBox="0 0 76 76" className="h-full w-full -rotate-90">
        <circle cx="38" cy="38" r={r} fill="none" strokeWidth="7" className="stroke-[var(--ez-track)]" />
        <circle cx="38" cy="38" r={r} fill="none" strokeWidth="7" strokeLinecap="round"
          className="stroke-[var(--ez-accent)] transition-[stroke-dashoffset] duration-500"
          strokeDasharray={c} strokeDashoffset={c - (c * pct) / 100} />
      </svg>
      <span className="absolute inset-0 flex items-center justify-center text-sm font-semibold tabular-nums text-[var(--ez-text)]">
        {pct}%
      </span>
    </div>
  );
}

/**
 * Revisão rápida: um flashcard real da fila do SRS (vencidos primeiro,
 * depois novos dentro do teto diário — mesma buildQueue da página de
 * flashcards). Virar mostra a tradução; responder usa gradeCard, então o
 * agendamento é idêntico ao da revisão completa. Só carrega o módulo do
 * cartão atual, não o curso inteiro.
 */
function QuickReview() {
  const { progress, gradeCard } = useProgress();
  const [pos, setPos] = useState(0);
  const [revealed, setRevealed] = useState(false);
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

  const grade = (g: ReviewGrade) => {
    if (!card) return;
    gradeCard(card.id, g, isNew(progress.srs[card.id]));
    setRevealed(false);
    setPos(pos + 1);
  };

  return (
    <section aria-label="Revisão rápida" className="ez-card p-6">
      <div className="flex items-center justify-between gap-3">
        <h2 className="inline-flex items-center gap-2 text-base font-semibold text-[var(--ez-text)]">
          <Layers size={17} className="text-[var(--ez-accent)]" aria-hidden /> Revisão rápida
        </h2>
        {queue.length > 0 && pos < queue.length && (
          <span className="text-xs tabular-nums text-[var(--ez-muted)]">{pos + 1} de {queue.length}</span>
        )}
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
            <RotateCcw size={14} aria-hidden /> Praticar tudo nos flashcards
          </Link>
        </>
      ) : !card ? (
        <p className="mt-3 text-sm text-[var(--ez-muted)]" aria-hidden>…</p>
      ) : (
        <>
          <div className="mt-4 rounded-xl border border-[var(--ez-border)] bg-[var(--ez-surface-2)] px-5 py-6 text-center">
            <p lang="en" className="text-2xl font-semibold text-[var(--ez-text)]">{card.en}</p>
            {card.ipa && <p className="mt-1 text-sm text-[var(--ez-muted)]">{card.ipa}</p>}
            {revealed ? (
              <>
                <p className="mt-4 border-t border-[var(--ez-border)] pt-4 text-lg text-[var(--ez-text)]">{card.pt}</p>
                {card.exampleEn && (
                  <p lang="en" className="mt-2 text-sm italic text-[var(--ez-muted)]">{card.exampleEn}</p>
                )}
              </>
            ) : (
              <p className="mt-4 text-sm text-[var(--ez-muted)]">Tente lembrar o significado antes de virar.</p>
            )}
          </div>
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <button type="button" className="ez-btn-quiet ez-btn-sm"
              onClick={() => speak(card.en, { voice: progress.settings.voice, rate: progress.settings.rate })}>
              <Volume2 size={15} aria-hidden /> Ouvir
            </button>
            {!revealed ? (
              <button type="button" className="ez-btn-primary ez-btn-sm" onClick={() => setRevealed(true)}>
                Virar cartão
              </button>
            ) : (
              <>
                <button type="button" className="ez-btn-quiet ez-btn-sm" onClick={() => grade('again')}>Não lembrei</button>
                <button type="button" className="ez-btn-primary ez-btn-sm" onClick={() => grade('good')}>Lembrei</button>
              </>
            )}
          </div>
          <Link to="/flashcards" className="ez-link mt-4 inline-block text-sm">Abrir flashcards</Link>
        </>
      )}
    </section>
  );
}
