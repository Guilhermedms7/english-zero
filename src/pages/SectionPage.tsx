import { useEffect, useMemo, useState } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import {
  ArrowLeft, BookOpen, Check, ChevronDown, ChevronRight, Clock3, Flag,
  Layers, Lock, MessagesSquare, Play, Sparkles, Target,
} from 'lucide-react';
import { MODULE_META, isExpansion, lessonKey, moduleLabel } from '../data/curriculum';
import { useProgress } from '../context/ProgressContext';
import { SECTIONS, nextStep, parseSection, sectionPath, sectionProgress } from '../lib/trail';
import type { ModuleMeta } from '../types';

type ModuleFilter = 'all' | 'active' | 'done' | 'locked';

const FILTERS: { id: ModuleFilter; label: string }[] = [
  { id: 'all', label: 'Todos os módulos' },
  { id: 'active', label: 'Em andamento' },
  { id: 'done', label: 'Concluídos' },
  { id: 'locked', label: 'Bloqueados' },
];

const LESSON_TYPES = [
  {
    label: 'Teoria',
    classes: 'border border-indigo-400/25 bg-indigo-500/15 text-indigo-700 dark:text-indigo-200',
    description: 'Explicação em português, exemplos com áudio e checagens rápidas.',
  },
  {
    label: 'Vocabulário',
    classes: 'border border-emerald-400/25 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300',
    description: 'Palavras e expressões novas em contexto, com pronúncia e prática.',
  },
  {
    label: 'Diálogo',
    classes: 'border border-amber-400/25 bg-amber-500/15 text-amber-800 dark:text-amber-300',
    description: 'Conversa completa para ouvir, entender e responder no ritmo real.',
  },
] as const;

/**
 * Página de UMA seção (/trilha/a1 … /trilha/b2): hero editorial, filtros
 * funcionais e módulos recolhíveis em linha do tempo, com painel lateral
 * de próximo marco e tipos de lição. Dados e desbloqueios reais do curso.
 */
export default function SectionPage() {
  const { section: raw } = useParams();
  const section = parseSection(raw);
  const { progress, isModuleUnlocked, isModuleDone } = useProgress();
  const [filter, setFilter] = useState<ModuleFilter>('all');
  const [openId, setOpenId] = useState<string | null>(null);

  const next = useMemo(() => nextStep(progress), [progress]);
  const nextInSection = useMemo(
    () => (section ? nextStep(progress, section) : null),
    [progress, section],
  );

  useEffect(() => {
    setFilter('all');
    setOpenId(nextInSection?.moduleId ?? null);
    // Só reinicia a apresentação ao trocar de seção; o progresso em si
    // continua vindo do ProgressContext.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [section]);

  if (!section) return <Navigate to="/" replace />;

  const meta = SECTIONS.find((s) => s.id === section)!;
  const nextMeta = SECTIONS[meta.num] ?? null;
  const p = sectionProgress(progress, section);
  const sectionModules = MODULE_META.filter((m) => m.section === section);
  const firstModuleIndex = MODULE_META.findIndex((m) => m.section === section);
  const sectionAccessible = section === 'A1'
    || progress.settings.unlockAll
    || progress.sectionUnlocks.includes(section)
    || (firstModuleIndex >= 0 && isModuleUnlocked(firstModuleIndex));
  const sectionState = p.complete
    ? { label: 'Concluída', classes: 'border border-emerald-400/25 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300' }
    : sectionAccessible
      ? { label: 'Em andamento', classes: 'border border-amber-400/25 bg-amber-500/15 text-amber-800 dark:text-amber-300' }
      : { label: 'Bloqueada', classes: 'bg-ink-100 text-ink-500 dark:bg-ink-800 dark:text-ink-300' };

  const moduleState = (mod: ModuleMeta) => {
    const index = MODULE_META.indexOf(mod);
    const unlocked = isModuleUnlocked(index);
    const done = isModuleDone(mod.id);
    const lessonsDone = mod.lessonTitles.filter((_, i) =>
      progress.completedLessons.includes(lessonKey(mod.id, i))).length;
    const dialogueDone = progress.completedDialogues.includes(mod.id);
    const stepsDone = lessonsDone + (dialogueDone ? 1 : 0);
    const current = nextInSection?.moduleId === mod.id;
    const active = !done && unlocked && (current || stepsDone > 0);
    return { index, unlocked, done, lessonsDone, dialogueDone, stepsDone, current, active };
  };

  const filteredModules = sectionModules.filter((mod) => {
    const state = moduleState(mod);
    if (filter === 'active') return state.active;
    if (filter === 'done') return state.done;
    if (filter === 'locked') return !state.unlocked && !state.done;
    return true;
  });

  const filterCount = (id: ModuleFilter) => sectionModules.filter((mod) => {
    const state = moduleState(mod);
    if (id === 'active') return state.active;
    if (id === 'done') return state.done;
    if (id === 'locked') return !state.unlocked && !state.done;
    return true;
  }).length;

  const renderStepRow = (
    mod: ModuleMeta,
    kind: 'lesson' | 'dialogue',
    lessonIndex = 0,
  ) => {
    const state = moduleState(mod);
    const isDialogue = kind === 'dialogue';
    const done = isDialogue
      ? state.dialogueDone
      : progress.completedLessons.includes(lessonKey(mod.id, lessonIndex));
    const unlocked = isDialogue
      ? state.lessonsDone === 3 || progress.settings.unlockAll
      : state.unlocked && (
        lessonIndex === 0
        || progress.completedLessons.includes(lessonKey(mod.id, lessonIndex - 1))
        || progress.settings.unlockAll
      );
    const current = state.current && nextInSection?.to === (
      isDialogue ? `/dialogo/${mod.id}` : `/licao/${mod.id}/${lessonIndex + 1}`
    );
    const type = isDialogue ? LESSON_TYPES[2] : LESSON_TYPES[lessonIndex === 1 ? 1 : 0];
    const title = isDialogue ? mod.dialogueTitle : mod.lessonTitles[lessonIndex];
    const focus = isDialogue ? 'Ouvir a conversa inteira e responder às perguntas' : mod.lessonFocus[lessonIndex];
    const href = isDialogue ? `/dialogo/${mod.id}` : `/licao/${mod.id}/${lessonIndex + 1}`;

    return (
      <li key={isDialogue ? 'dialogue' : lessonIndex}
        className="flex flex-col gap-3 rounded-2xl border border-[var(--ez-border)] ez-inner-box px-4 py-3.5 sm:flex-row sm:items-center">
        <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${
          done
            ? 'bg-emerald-500 text-white'
            : current
              ? 'bg-grape-600 hover:bg-grape-500 text-white shadow-[0_3px_0_0_#3730a3]'
              : unlocked
                ? 'bg-grape-100 text-grape-600 dark:bg-grape-500/15 dark:text-grape-200'
                : 'bg-ink-100 text-ink-400 dark:bg-ink-800 dark:text-ink-500'
        }`} aria-hidden>
          {done ? <Check size={19} strokeWidth={3} /> : unlocked ? <Play size={17} fill="currentColor" /> : <Lock size={16} />}
        </span>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <p className="font-semibold text-[var(--ez-text)]">
              {isDialogue ? 'Diálogo' : `Lição ${lessonIndex + 1}`} · {title}
            </p>
            <span className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${type.classes}`}>{type.label}</span>
            {current && <span className="text-xs font-bold text-grape-600 dark:text-grape-300">Você está aqui</span>}
          </div>
          <p className="mt-0.5 truncate text-sm text-[var(--ez-muted)]">{focus}</p>
          <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-medium text-[var(--ez-muted)]">
            <span className="inline-flex items-center gap-1"><Clock3 size={13} /> ~{isDialogue ? 5 : 8} min</span>
            <span>+{isDialogue ? 15 : 20} XP</span>
            <span>{done ? 'Concluída' : unlocked ? 'Disponível' : 'Bloqueada'}</span>
          </p>
        </div>

        {unlocked ? (
          <Link to={href} className={current ? 'ez-btn-primary ez-btn-sm shrink-0' : 'ez-btn-quiet ez-btn-sm shrink-0'}>
            {done ? 'Rever' : 'Abrir lição'}
          </Link>
        ) : !state.unlocked ? (
          <Link to={`/desbloquear-modulo/${mod.id}`} className="ez-btn-quiet ez-btn-sm shrink-0">
            <Lock size={15} /> Teste de desbloqueio
          </Link>
        ) : (
          <span className="shrink-0 rounded-xl border border-[var(--ez-border)] px-4 py-2.5 text-sm font-medium text-[var(--ez-muted)]">
            Conclua o passo anterior
          </span>
        )}
      </li>
    );
  };

  const renderModule = (mod: ModuleMeta, position: number) => {
    const state = moduleState(mod);
    const open = openId === mod.id;
    const showExpansionHeading = isExpansion(mod)
      && !filteredModules.slice(0, position).some((m) => isExpansion(m));
    const stateSeal = state.done
      ? { label: 'Concluído', classes: 'border border-emerald-400/25 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300' }
      : !state.unlocked
        ? { label: 'Bloqueado', classes: 'bg-ink-100 text-ink-500 dark:bg-ink-800 dark:text-ink-300' }
        : state.current
          ? { label: 'Você está aqui', classes: 'border border-indigo-400/30 bg-indigo-500/15 text-indigo-700 dark:text-indigo-200' }
          : state.active
            ? { label: 'Em andamento', classes: 'border border-amber-400/25 bg-amber-500/15 text-amber-800 dark:text-amber-300' }
            : { label: 'Disponível', classes: 'border border-indigo-400/25 bg-indigo-500/15 text-indigo-700 dark:text-indigo-200' };

    return (
      <div key={mod.id}>
        {showExpansionHeading && (
          <div className="mb-4 ml-14 sm:ml-16">
            <h3 className="text-sm font-bold uppercase tracking-wider text-[var(--ez-muted)]">
              Expansão {section} · vocabulário extra
            </h3>
            <p className="mt-1 text-sm text-[var(--ez-muted)]">
              Módulos ao fim da seção para fechar o vocabulário do nível sem pular a trilha principal.
            </p>
          </div>
        )}
        <article className="relative grid grid-cols-[2.75rem_minmax(0,1fr)] gap-3 sm:grid-cols-[3.5rem_minmax(0,1fr)] sm:gap-4">
          <div className="relative z-10 flex justify-center pt-5">
            <span className={`flex h-11 w-11 items-center justify-center rounded-full border-4 border-[var(--ez-bg)] text-sm font-black sm:h-14 sm:w-14 sm:text-base ${
              state.done
                ? 'bg-emerald-500 text-white'
                : state.current
                  ? 'bg-grape-600 hover:bg-grape-500 text-white shadow-[0_4px_0_0_#3730a3]'
                  : state.unlocked
                    ? 'bg-grape-100 text-grape-700 dark:bg-grape-500/20 dark:text-grape-200'
                    : 'bg-ink-100 text-ink-400 dark:bg-ink-800 dark:text-ink-500'
            }`} aria-hidden>
              {state.done ? <Check size={22} strokeWidth={3} /> : mod.number}
            </span>
          </div>

          <div className={`ez-card overflow-hidden ${!state.unlocked && !state.done ? 'opacity-75' : ''}`}>
            <button
              type="button"
              aria-expanded={open}
              aria-controls={`module-panel-${mod.id}`}
              onClick={() => setOpenId(open ? null : mod.id)}
              className="w-full px-5 py-5 text-left transition-colors hover:bg-[var(--ez-surface-2)] sm:px-6"
            >
              <span className="flex flex-wrap items-center gap-2">
                <span className="ez-section-label">{moduleLabel(mod)}</span>
                <span className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${stateSeal.classes}`}>{stateSeal.label}</span>
                <span className="ml-auto text-sm font-semibold tabular-nums text-[var(--ez-muted)]">{state.stepsDone}/4 passos</span>
                <ChevronDown size={20} className={`shrink-0 text-[var(--ez-muted)] transition-transform ${open ? 'rotate-180' : ''}`} aria-hidden />
              </span>
              <span className="mt-2 block text-xl font-bold leading-snug text-[var(--ez-text)]">{mod.title}</span>
              <span className="mt-1 block text-[15px] leading-relaxed text-[var(--ez-muted)]">{mod.subtitle}</span>
              <span className="mt-3 block h-1.5 overflow-hidden rounded-full bg-[var(--ez-track)]" aria-hidden>
                <span className="block h-full rounded-full bg-grape-500 shadow-[0_0_10px_rgb(99_102_241/0.7)] transition-[width] duration-500" style={{ width: `${state.stepsDone * 25}%` }} />
              </span>
            </button>

            {open && (
              <div id={`module-panel-${mod.id}`} className="ez-expanded border-t border-[var(--ez-border)] px-5 py-5 sm:px-6">
                <p className="text-[15px] leading-relaxed text-[var(--ez-muted)]">
                  <strong className="font-semibold text-[var(--ez-text)]">Objetivo:</strong> {mod.goal}
                  {' '}· {mod.vocabCount} palavras novas
                </p>
                <ul className="mt-4 grid gap-3">
                  {mod.lessonTitles.map((_, i) => renderStepRow(mod, 'lesson', i))}
                  {renderStepRow(mod, 'dialogue')}
                </ul>
                {!state.unlocked && !state.done && (
                  <Link to={`/desbloquear-modulo/${mod.id}`} className="ez-btn-primary mt-4 w-full sm:w-auto">
                    <Lock size={16} /> Fazer teste para desbloquear este módulo
                  </Link>
                )}
              </div>
            )}
          </div>
        </article>
      </div>
    );
  };

  return (
    <div className="mx-auto w-full max-w-[1200px] px-4 pb-24 pt-6 sm:px-6">
      <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-sm font-medium text-[var(--ez-muted)]">
        <Link to="/" className="transition-colors hover:text-grape-600 dark:hover:text-grape-300">Início</Link>
        <ChevronRight size={15} aria-hidden />
        <Link to="/" className="transition-colors hover:text-grape-600 dark:hover:text-grape-300">Trilha</Link>
        <ChevronRight size={15} aria-hidden />
        <span aria-current="page" className="font-semibold text-[var(--ez-text)]">Seção {meta.num} · {section}</span>
      </nav>

      <div className="mt-5 grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
        <main className="min-w-0">
          <header className="ez-card ez-hero px-6 py-7 sm:px-8">
            <Link to="/" className="inline-flex items-center gap-1.5 text-sm font-semibold text-grape-600 transition-colors hover:text-grape-500 dark:text-grape-300">
              <ArrowLeft size={16} /> Todas as seções
            </Link>
            <div className="mt-5 flex flex-wrap items-center gap-2">
              <span className="ez-section-label">Seção {meta.num} · {section}</span>
              <span className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${sectionState.classes}`}>{sectionState.label}</span>
            </div>
            <h1 className="mt-3 text-4xl font-bold leading-tight text-[var(--ez-text)] sm:text-5xl">{meta.title}</h1>
            <p className="mt-3 max-w-2xl text-base leading-relaxed text-[var(--ez-muted)]">{meta.desc}</p>
            <p className="mt-2 max-w-2xl text-base font-medium leading-relaxed text-[var(--ez-text)]">{meta.canDo}</p>

            <div className="mt-7 flex flex-wrap items-end justify-between gap-2">
              <p className="text-sm font-medium text-[var(--ez-muted)]">
                {p.modulesDone} de {p.modulesTotal} módulos concluídos · {p.done} de {p.total} passos
              </p>
              <p className="text-2xl font-bold tabular-nums text-[var(--ez-text)]">{p.pct}%</p>
            </div>
            <div className="ez-progress mt-2" role="progressbar" aria-valuenow={p.done} aria-valuemin={0} aria-valuemax={p.total} aria-label={`Progresso da seção ${section}`}>
              <div className="ez-progress-fill" style={{ width: `${p.pct}%` }} />
            </div>

            <div className="mt-6 flex flex-wrap gap-3">
              {!sectionAccessible && !p.complete ? (
                <Link to={`/desbloquear/${section.toLowerCase()}`} className="ez-btn-primary">
                  <Lock size={17} /> Fazer prova para desbloquear o {section}
                </Link>
              ) : nextInSection ? (
                <Link to={nextInSection.to} className="ez-btn-primary">
                  <Play size={17} fill="currentColor" /> Continuar próxima lição
                </Link>
              ) : p.complete && next ? (
                <Link to={next.to} className="ez-btn-primary">
                  <Play size={17} fill="currentColor" /> Continuar na Seção {next.section}
                </Link>
              ) : (
                <Link to={`/leitura?secao=${section}`} className="ez-btn-primary">
                  <BookOpen size={17} /> Revisar com leitura e escuta
                </Link>
              )}
              <Link to={`/leitura?secao=${section}`} className="ez-btn-quiet">
                <BookOpen size={17} /> Leitura e escuta do {section}
              </Link>
              <Link to={`/projeto/${section.toLowerCase()}`} className="ez-btn-quiet">
                <Flag size={17} /> Projeto{progress.projectsDone.includes(section) ? ' ✓' : ''}
              </Link>
            </div>
            {!sectionAccessible && !p.complete && (
              <p className="mt-4 text-sm leading-relaxed text-[var(--ez-muted)]">
                Você pode explorar os módulos abaixo. Para abrir as lições direto, faça a prova do nível anterior:
                20 questões, nota mínima de 75% — até 5 erros.
              </p>
            )}
          </header>

          <div className="mt-7 flex flex-wrap gap-2" role="group" aria-label="Filtrar módulos">
            {FILTERS.map((item) => (
              <button
                key={item.id}
                type="button"
                aria-pressed={filter === item.id}
                onClick={() => setFilter(item.id)}
                className={`rounded-full px-4 py-2.5 text-sm font-semibold transition ${
                  filter === item.id
                    ? 'bg-grape-600 hover:bg-grape-500 text-white shadow-[0_3px_0_0_#3730a3]'
                    : 'border border-[var(--ez-border)] bg-[var(--ez-surface)] text-[var(--ez-muted)] hover:border-grape-400 hover:text-grape-600 dark:hover:text-grape-300'
                }`}
              >
                {item.label} <span className="tabular-nums opacity-75">({filterCount(item.id)})</span>
              </button>
            ))}
          </div>

          {filteredModules.length > 0 ? (
            <section aria-label={`Módulos da seção ${section}`} className="relative mt-6">
              <div className="absolute bottom-8 left-[1.375rem] top-8 w-px bg-[var(--ez-border)] sm:left-[1.75rem]" aria-hidden />
              <div className="relative grid gap-4">
                {filteredModules.map((mod, i) => renderModule(mod, i))}
              </div>
            </section>
          ) : (
            <div className="ez-card mt-6 px-6 py-10 text-center">
              <p className="font-semibold text-[var(--ez-text)]">Nenhum módulo neste filtro ainda.</p>
              <p className="mt-1 text-sm text-[var(--ez-muted)]">Troque o filtro para ver os {sectionModules.length} módulos da seção.</p>
            </div>
          )}
        </main>

        <aside className="grid gap-6 lg:sticky lg:top-24">
          <section className="ez-card px-6 py-6" aria-labelledby="next-milestone-title">
            <p className="flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-grape-600 dark:text-grape-300">
              <Target size={17} /> Próximo marco
            </p>
            {nextMeta ? (
              <>
                <h2 id="next-milestone-title" className="mt-3 text-2xl font-bold text-[var(--ez-text)]">
                  Seção {nextMeta.num} · {nextMeta.id}
                </h2>
                <p className="mt-1 font-semibold text-[var(--ez-text)]">{nextMeta.title}</p>
                <p className="mt-2 text-sm leading-relaxed text-[var(--ez-muted)]">{nextMeta.canDo}</p>
                <div className="mt-5 flex items-end justify-between gap-3 text-sm">
                  <span className="font-medium text-[var(--ez-muted)]">Requisito: concluir o {section} ou passar na prova</span>
                  <span className="font-bold tabular-nums text-[var(--ez-text)]">{p.pct}%</span>
                </div>
                <div className="ez-progress mt-2" role="progressbar" aria-valuenow={p.done} aria-valuemin={0} aria-valuemax={p.total} aria-label={`Requisito para a seção ${nextMeta.id}`}>
                  <div className="ez-progress-fill" style={{ width: `${p.pct}%` }} />
                </div>
                <p className="mt-2 text-sm text-[var(--ez-muted)]">
                  {p.modulesDone} de {p.modulesTotal} módulos do {section} concluídos
                </p>
                <Link to={sectionPath(nextMeta.id)} className="ez-btn-quiet ez-btn-sm mt-5 w-full">
                  Ver a próxima seção
                </Link>
              </>
            ) : (
              <>
                <h2 id="next-milestone-title" className="mt-3 text-2xl font-bold text-[var(--ez-text)]">Conclusão do curso</h2>
                <p className="mt-2 text-sm leading-relaxed text-[var(--ez-muted)]">
                  Ao fechar o B2, revise com o simulado final e o projeto da seção para consolidar o que aprendeu.
                </p>
                <div className="mt-5 flex items-end justify-between gap-3 text-sm">
                  <span className="font-medium text-[var(--ez-muted)]">Progresso do B2</span>
                  <span className="font-bold tabular-nums text-[var(--ez-text)]">{p.pct}%</span>
                </div>
                <div className="ez-progress mt-2" role="progressbar" aria-valuenow={p.done} aria-valuemin={0} aria-valuemax={p.total} aria-label="Progresso para concluir o curso">
                  <div className="ez-progress-fill" style={{ width: `${p.pct}%` }} />
                </div>
                <Link to="/simulados" className="ez-btn-quiet ez-btn-sm mt-5 w-full">Abrir simulados</Link>
              </>
            )}
          </section>

          <section className="ez-card px-6 py-6" aria-labelledby="lesson-types-title">
            <p className="flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-grape-600 dark:text-grape-300">
              <Layers size={17} /> Tipos de lição
            </p>
            <h2 id="lesson-types-title" className="mt-3 text-2xl font-bold text-[var(--ez-text)]">Como cada módulo funciona</h2>
            <ul className="mt-5 grid gap-4">
              {LESSON_TYPES.map((type) => (
                <li key={type.label} className="flex gap-3">
                  <span className={`mt-0.5 h-fit rounded-full px-2.5 py-1 text-[11px] font-bold ${type.classes}`}>{type.label}</span>
                  <p className="text-sm leading-relaxed text-[var(--ez-muted)]">{type.description}</p>
                </li>
              ))}
            </ul>
            <p className="mt-5 flex gap-2 border-t border-[var(--ez-border)] pt-4 text-sm leading-relaxed text-[var(--ez-muted)]">
              <Sparkles size={17} className="mt-0.5 shrink-0 text-grape-500" />
              Cada módulo tem 3 lições e 1 diálogo: 4 passos no total, sem cobrança de conteúdo ainda não ensinado.
            </p>
            <p className="mt-3 flex gap-2 text-sm leading-relaxed text-[var(--ez-muted)]">
              <MessagesSquare size={17} className="mt-0.5 shrink-0 text-grape-500" />
              Módulo bloqueado pode ser aberto pela prova de desbloqueio, sem apagar seu progresso.
            </p>
          </section>
        </aside>
      </div>
    </div>
  );
}
