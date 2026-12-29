import { useMemo, useState } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { ArrowLeft, Check, ChevronDown, Lock, MessagesSquare, Play, Search } from 'lucide-react';
import { MODULE_META, isExpansion, lessonKey, moduleLabel } from '../data/curriculum';
import { useProgress } from '../context/ProgressContext';
import { ProgressBar } from '../components/ui';
import { SECTIONS, nextStep, parseSection, sectionPath, sectionProgress } from '../lib/trail';
import type { ModuleMeta } from '../types';

/**
 * Página de UMA seção (/trilha/a1 … /trilha/b2): só os módulos dela,
 * incluindo os de expansão. Busca, Continuar e grupos recolhíveis
 * (módulos do curso × expansão) ficam aqui; as abas A1–B2 trocam de página.
 */
export default function SectionPage() {
  const { section: raw } = useParams();
  const section = parseSection(raw);
  const { progress, isModuleUnlocked, isModuleDone } = useProgress();
  const [query, setQuery] = useState('');
  const searching = query.trim().length > 0;

  const next = useMemo(() => nextStep(progress), [progress]);
  const nextInSection = useMemo(
    () => (section ? nextStep(progress, section) : null),
    [progress, section],
  );

  // Grupo onde o aluno está nasce aberto; o outro, recolhido.
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>(() => {
    const nextMod = next ? MODULE_META.find((m) => m.id === next.moduleId) : undefined;
    const inExpansion = !!nextMod && nextMod.section === section && isExpansion(nextMod);
    return { curso: !inExpansion, expansao: inExpansion };
  });

  if (!section) return <Navigate to="/" replace />;
  const meta = SECTIONS.find((s) => s.id === section)!;
  const p = sectionProgress(progress, section);
  const sectionModules = MODULE_META.filter((m) => m.section === section);

  const matches = (mod: ModuleMeta) => {
    if (!searching) return true;
    const q = query.trim().toLowerCase();
    return mod.title.toLowerCase().includes(q)
      || mod.subtitle.toLowerCase().includes(q)
      || mod.goal.toLowerCase().includes(q)
      || String(mod.number) === q
      || mod.lessonTitles.some((t) => t.toLowerCase().includes(q))
      || mod.lessonFocus.some((f) => f.toLowerCase().includes(q));
  };

  const groups = [
    { id: 'curso', title: 'Módulos do curso', mods: sectionModules.filter((m) => !isExpansion(m) && matches(m)) },
    { id: 'expansao', title: `Expansão ${section} · vocabulário extra`, mods: sectionModules.filter((m) => isExpansion(m) && matches(m)) },
  ].filter((g) => g.mods.length > 0 || !searching);
  const anyMatch = groups.some((g) => g.mods.length > 0);

  const renderModule = (mod: ModuleMeta) => {
    const index = MODULE_META.indexOf(mod);
    const unlocked = isModuleUnlocked(index);
    const done = isModuleDone(mod.id);
    const lessonsDone = mod.lessonTitles.filter((_, i) => progress.completedLessons.includes(lessonKey(mod.id, i))).length;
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
          {mod.lessonTitles.map((_, i) => {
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
        <p className="mt-3 text-xs text-ink-400">{mod.vocabCount} palavras novas · {mod.subtitle}</p>
        {!unlocked && (
          <Link to={`/desbloquear-modulo/${mod.id}`}
            className="mt-3 inline-flex items-center gap-2 rounded-full bg-honey-100 px-4 py-2 text-sm font-bold text-ink-900 hover:bg-honey-200">
            <Lock size={14} /> Fazer teste para desbloquear este módulo
          </Link>
        )}
      </article>
    );
  };

  return (
    <div className="mx-auto max-w-5xl px-4 pb-24">
      <Link to="/" className="inline-flex items-center gap-1 text-sm font-bold text-ink-500 hover:text-coral-500">
        <ArrowLeft size={16} /> Todas as seções
      </Link>

      <header className="relative mt-4 overflow-hidden rounded-[2rem] bg-ink-900 px-6 py-8 text-white sm:px-10">
        <div className="absolute -right-8 -top-8 select-none text-[9rem] opacity-10 floaty" aria-hidden>🇺🇸</div>
        <p className="chip bg-honey-400 text-ink-900">Seção {meta.num} · {section}</p>
        <h1 className="mt-3 font-display text-4xl font-extrabold">{meta.title}</h1>
        <p className="mt-2 max-w-xl text-ink-200">{meta.desc}</p>
        <p className="mt-2 max-w-xl font-semibold">{meta.canDo}</p>
        <div className="mt-5 flex max-w-md items-center gap-3">
          <div className="flex-1"><ProgressBar value={p.done} max={p.total} /></div>
          <span className="text-sm font-extrabold">{p.pct}%</span>
        </div>
        <p className="mt-2 text-sm text-ink-300">
          {p.modulesDone} de {p.modulesTotal} módulos concluídos · {p.done} de {p.total} passos
        </p>
        {nextInSection ? (
          <Link to={nextInSection.to} className="btn-primary mt-5 inline-flex items-center gap-2">
            <Play size={18} /> Continuar de onde parei
            <span className="hidden font-semibold opacity-80 sm:inline">· {nextInSection.label}</span>
          </Link>
        ) : p.complete && next ? (
          <Link to={next.to} className="btn-primary mt-5 inline-flex items-center gap-2">
            <Play size={18} /> Seção concluída — continuar no {next.section}
          </Link>
        ) : null}
      </header>

{section !== 'A1' && !progress.sectionUnlocks.includes(section) && !progress.settings.unlockAll && p.done === 0 && (
        <div className="card mt-6 flex flex-wrap items-center justify-between gap-4 p-5">
          <p className="max-w-xl text-sm">
            <strong>Seção ainda bloqueada?</strong> Você pode ver todos os módulos abaixo.
            Para abrir as lições direto, faça a prova do nível anterior (30 questões, nota mínima de 83% — até 5 erros).
          </p>
          <Link to={`/desbloquear/${section.toLowerCase()}`} className="btn-primary">
            Fazer prova para desbloquear o {section}
          </Link>
        </div>
      )}

      <div className="mt-6 flex flex-wrap gap-3">
        <Link to={`/leitura?secao=${section}`} className="btn-soft">Leitura e escuta do {section}</Link>
        <Link to={`/projeto/${section.toLowerCase()}`} className="btn-soft">
          Projeto da seção{progress.projectsDone.includes(section) ? ' · concluído ✓' : ''}
        </Link>
      </div>

      {/* Barra fixa: troca de seção (página) + busca nesta seção */}
      <div className="sticky top-16 z-20 -mx-4 mt-6 bg-white/90 px-4 py-3 backdrop-blur dark:bg-ink-950/90">
        <div className="flex flex-wrap items-center gap-2">
          <nav className="flex gap-2" aria-label="Seções">
            {SECTIONS.map(({ id }) => {
              const sp = sectionProgress(progress, id);
              const active = id === section;
              return (
                <Link key={id} to={sectionPath(id)} aria-current={active ? 'page' : undefined}
                  className={`chip px-4 py-2 text-sm ${active ? 'bg-coral-500 text-white' : 'bg-ink-900 text-white dark:bg-ink-100 dark:text-ink-900'}`}>
                  {id} · {sp.pct}%
                </Link>
              );
            })}
          </nav>
          <label className="flex min-w-52 flex-1 items-center gap-2 rounded-full border-2 border-ink-100 bg-white px-4 py-2 dark:border-ink-700 dark:bg-ink-900">
            <Search size={16} className="shrink-0 text-ink-400" />
            <input value={query} onChange={(e) => setQuery(e.target.value)}
              placeholder={`Buscar nesta seção… (ex.: viagem, passado, ${sectionModules[0]?.number ?? 1})`}
              aria-label={`Buscar módulo na seção ${section}`}
              className="w-full bg-transparent text-sm font-semibold outline-none" />
          </label>
        </div>
      </div>

      {searching && !anyMatch && (
        <p className="mt-10 text-sm font-semibold text-ink-400">
          Nenhum módulo da seção {section} combina com “{query.trim()}”.
        </p>
      )}

      {groups.map((group) => {
        const open = searching ? group.mods.length > 0 : !!openGroups[group.id];
        if (group.mods.length === 0) return null;
        return (
          <section key={group.id} className="mt-10">
            <button type="button" className="flex w-full items-center justify-between gap-4 text-left"
              onClick={() => setOpenGroups((prev) => ({ ...prev, [group.id]: !prev[group.id] }))}
              aria-expanded={open}>
              <h2 className="flex items-center gap-2 font-display text-2xl font-extrabold">
                {group.title}
                <ChevronDown size={24} className={`text-coral-500 transition-transform ${open ? 'rotate-180' : ''}`} />
              </h2>
              <span className="text-xs font-bold text-ink-400">
                {group.mods.length} módulo(s) · {open ? 'toque para recolher' : 'toque para expandir'}
              </span>
            </button>
            {open && <div className="mt-6 grid gap-4 sm:grid-cols-2">{group.mods.map(renderModule)}</div>}
          </section>
        );
      })}
    </div>
  );
}
