import { useMemo, useState } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { ArrowLeft, BookOpen, Check, ChevronDown, Flag, Lock, MessagesSquare, Play, Search, Star, X } from 'lucide-react';
import { MODULE_META, isExpansion, lessonKey, moduleLabel } from '../data/curriculum';
import { useProgress } from '../context/ProgressContext';
import { ProgressBar } from '../components/ui';
import { SECTIONS, nextStep, parseSection, sectionPath, sectionProgress } from '../lib/trail';
import type { ModuleMeta } from '../types';
import { SECTION_COLORS } from '../lib/sectionColors';

/**
 * Página de UMA seção (/trilha/a1 … /trilha/b2) como MAPA: coluna central
 * única, caminho em zigue-zague de nós grandes (também no celular) e balão
 * ancorado ao tocar num nó — sem lista de cartões nem painel lateral.
 */
export default function SectionPage() {
  const { section: raw } = useParams();
  const section = parseSection(raw);
  const { progress, isModuleUnlocked, isModuleDone } = useProgress();
  const [query, setQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const searching = query.trim().length > 0;

  const next = useMemo(() => nextStep(progress), [progress]);
  const nextInSection = useMemo(
    () => (section ? nextStep(progress, section) : null),
    [progress, section],
  );

  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>(() => {
    const nextMod = next ? MODULE_META.find((m) => m.id === next.moduleId) : undefined;
    const inExpansion = !!nextMod && nextMod.section === section && isExpansion(nextMod);
    return { curso: !inExpansion, expansao: inExpansion };
  });

  if (!section) return <Navigate to="/" replace />;
  const meta = SECTIONS.find((s) => s.id === section)!;
  const p = sectionProgress(progress, section);
  const sectionModules = MODULE_META.filter((m) => m.section === section);
  const colors = SECTION_COLORS[section];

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

  // Zigue-zague do mapa (px): vai e volta, também no celular.
  const ZIG = [0, 72, 122, 72, 0, -72, -122, -72];

  const renderBalloon = (mod: ModuleMeta) => {
    const index = MODULE_META.indexOf(mod);
    const unlocked = isModuleUnlocked(index);
    const done = isModuleDone(mod.id);
    const isCurrent = nextInSection?.moduleId === mod.id;
    const lessonsDone = mod.lessonTitles.filter((_, i) => progress.completedLessons.includes(lessonKey(mod.id, i))).length;
    const dialogueDone = progress.completedDialogues.includes(mod.id);
    return (
      <div className={`pop relative z-20 mx-auto mt-1 w-[min(21rem,calc(100vw-3rem))] rounded-[1.75rem] p-5 text-left text-white ${colors.banner}`} role="region" aria-label={`Detalhes de ${mod.title}`}>
        <span className="absolute -top-2 left-1/2 h-4 w-4 -translate-x-1/2 rotate-45 rounded-[4px] bg-inherit" aria-hidden />
        <div className="flex items-start justify-between gap-3">
          <p className="text-[11px] font-black uppercase tracking-widest text-white/85">
            {moduleLabel(mod)}{done ? ' · concluído ✓' : isCurrent ? ' · você está aqui' : !unlocked ? ' · bloqueado' : ''}
          </p>
          <button type="button" aria-label="Fechar" onClick={() => setSelectedId(null)} className="rounded-full bg-white/20 p-1 transition hover:bg-white/35">
            <X size={15} strokeWidth={3} />
          </button>
        </div>
        <h3 className="mt-1 font-display text-2xl font-black leading-tight">{mod.title}</h3>
        <p className="mt-1 text-sm font-semibold text-white/90">{mod.goal}</p>
        <div className="mt-4 flex items-center gap-3">
          <div className="flex-1"><ProgressBar value={lessonsDone + (dialogueDone ? 1 : 0)} max={4} barClass="bg-white" trackClass="bg-black/25" /></div>
          <span className="text-xs font-extrabold">{lessonsDone + (dialogueDone ? 1 : 0)}/4</span>
        </div>
        <div className="mt-4 grid gap-2">
          {mod.lessonTitles.map((title, i) => {
            const lessonDone = progress.completedLessons.includes(lessonKey(mod.id, i));
            const lessonUnlocked = unlocked && (i === 0 || progress.completedLessons.includes(lessonKey(mod.id, i - 1)) || progress.settings.unlockAll);
            const isNextLesson = isCurrent && nextInSection?.to === `/licao/${mod.id}/${i + 1}`;
            return lessonUnlocked ? (
              <Link key={i} to={`/licao/${mod.id}/${i + 1}`}
                className={`flex items-center justify-between gap-2 rounded-2xl px-4 py-3 text-sm font-extrabold uppercase tracking-wide transition active:translate-y-0.5 ${isNextLesson ? 'bg-white text-ink-900 shadow-[0_4px_0_0_rgb(0_0_0/0.25)]' : 'bg-white/20 text-white hover:bg-white/30'}`}>
                <span className="flex items-center gap-2">{lessonDone ? <Check size={16} strokeWidth={3.5} /> : <Play size={15} />} Lição {i + 1}</span>
                <span className="truncate text-xs font-bold normal-case tracking-normal opacity-80">{title}</span>
              </Link>
            ) : (
              <span key={i} className="flex items-center gap-2 rounded-2xl bg-black/20 px-4 py-3 text-sm font-extrabold uppercase tracking-wide text-white/70">
                <Lock size={14} /> Lição {i + 1}
              </span>
            );
          })}
          {lessonsDone === 3 || progress.settings.unlockAll ? (
            <Link to={`/dialogo/${mod.id}`}
              className="flex items-center gap-2 rounded-2xl bg-white/20 px-4 py-3 text-sm font-extrabold uppercase tracking-wide text-white transition hover:bg-white/30 active:translate-y-0.5">
              {dialogueDone ? <Check size={16} strokeWidth={3.5} /> : <MessagesSquare size={15} />} Diálogo
            </Link>
          ) : (
            <span className="flex items-center gap-2 rounded-2xl bg-black/20 px-4 py-3 text-sm font-extrabold uppercase tracking-wide text-white/70">
              <Lock size={14} /> Diálogo
            </span>
          )}
        </div>
        <p className="mt-3 text-xs font-bold text-white/80">{mod.vocabCount} palavras novas · {mod.subtitle}</p>
        {!unlocked && (
          <Link to={`/desbloquear-modulo/${mod.id}`} className="btn mt-4 w-full bg-honey-400 text-ink-900 shadow-[0_4px_0_0_#b45309] hover:bg-honey-300 active:translate-y-1 active:shadow-none">
            <Lock size={15} /> Fazer teste para desbloquear este módulo
          </Link>
        )}
      </div>
    );
  };

  const renderNode = (mod: ModuleMeta, posInGroup: number) => {
    const index = MODULE_META.indexOf(mod);
    const unlocked = isModuleUnlocked(index);
    const done = isModuleDone(mod.id);
    const isCurrent = nextInSection?.moduleId === mod.id;
    const selected = selectedId === mod.id;
    const offset = ZIG[posInGroup % ZIG.length];
    const labelFirst = offset > 0;
    const label = (
      <span className={`w-[7.25rem] shrink-0 rounded-2xl bg-white/75 px-3 py-2 backdrop-blur-sm dark:bg-ink-900/75 sm:w-40 ${labelFirst ? 'text-right' : 'text-left'}`}>
        <span className="block text-[11px] font-black uppercase tracking-widest text-ink-400">{moduleLabel(mod)}</span>
        <span className={`block text-sm font-extrabold leading-snug ${unlocked ? 'text-ink-700 dark:text-ink-100' : 'text-ink-400'}`}>{mod.title}</span>
      </span>
    );
    return (
      <div key={mod.id} className="flex w-full flex-col items-center">
        <div className="flex items-center gap-3 transition-transform sm:gap-4" style={{ transform: `translateX(calc(${offset}px * var(--zig-scale)))` }}>
          {labelFirst && label}
          <div className="flex shrink-0 flex-col items-center">
            {isCurrent && !selected && (
              <span className="bounce-soft z-10 -mb-2 rounded-2xl border-2 border-ink-200 bg-white px-3 py-1.5 text-xs font-black uppercase tracking-widest text-grape-600 shadow-card dark:border-ink-700 dark:bg-ink-900 dark:text-grape-300">
                Começar
              </span>
            )}
            <button
              type="button"
              aria-expanded={selected}
              aria-label={`${moduleLabel(mod)}: ${mod.title}${done ? ' (concluído)' : !unlocked ? ' (bloqueado)' : isCurrent ? ' (você está aqui)' : ''}`}
              onClick={() => setSelectedId(selected ? null : mod.id)}
              className={`node h-[5.5rem] w-[5.5rem] text-[2.6rem] ${done || isCurrent || unlocked ? `node-done ${colors.node}` : 'node-locked'} ${isCurrent ? 'node-current ring-4 ring-white dark:ring-ink-950' : ''} ${unlocked && !done && !isCurrent ? 'opacity-90' : ''}`}
            >
              {done ? <Check size={42} strokeWidth={3.5} /> : isCurrent ? <Star size={40} fill="currentColor" /> : (
                <span aria-hidden className={!unlocked ? 'opacity-55 grayscale' : undefined}>{mod.icon}</span>
              )}
              {!unlocked && (
                <span className="absolute -bottom-1 -right-1 flex h-8 w-8 items-center justify-center rounded-full border-[3px] border-[#f1f0fb] bg-ink-500 text-white dark:border-ink-950 dark:bg-ink-700" aria-hidden>
                  <Lock size={14} strokeWidth={3} />
                </span>
              )}
            </button>
          </div>
          {!labelFirst && label}
        </div>
        {selected && renderBalloon(mod)}
      </div>
    );
  };

  return (
    <div className="relative mx-auto max-w-xl px-4 pb-28">
      {/* Decoração discreta das laterais no desktop */}
      <span className="pointer-events-none absolute -left-52 top-72 hidden select-none text-6xl opacity-[0.13] xl:block floaty" aria-hidden>🎧</span>
      <span className="pointer-events-none absolute -right-52 top-[34rem] hidden select-none text-6xl opacity-[0.13] xl:block floaty" aria-hidden>💬</span>
      <span className="pointer-events-none absolute -left-48 top-[58rem] hidden select-none text-6xl opacity-[0.13] xl:block floaty" aria-hidden>📚</span>
      <span className="pointer-events-none absolute -right-48 top-[82rem] hidden select-none text-6xl opacity-[0.13] xl:block floaty" aria-hidden>⭐</span>
      <div className="flex items-center justify-between gap-3">
        <Link to="/" className="inline-flex items-center gap-1 text-sm font-extrabold text-ink-500 hover:text-grape-600">
          <ArrowLeft size={17} strokeWidth={3} /> Todas as seções
        </Link>
        <div className="flex items-center gap-2">
          <nav className="flex gap-1.5" aria-label="Seções">
            {SECTIONS.map(({ id }) => {
              const sp = sectionProgress(progress, id);
              const active = id === section;
              return (
                <Link key={id} to={sectionPath(id)} aria-current={active ? 'page' : undefined}
                  className={`rounded-full px-3 py-1.5 text-xs font-black uppercase tracking-wide transition active:translate-y-0.5 ${active ? `${SECTION_COLORS[id].banner} text-white` : 'border-2 border-b-4 border-ink-200 bg-white text-ink-500 hover:bg-ink-50 dark:border-ink-700 dark:bg-ink-900 dark:text-ink-300'}`}>
                  {id} · {sp.pct}%
                </Link>
              );
            })}
          </nav>
          <button type="button" aria-expanded={searchOpen} aria-label="Buscar nesta seção"
            onClick={() => { setSearchOpen((v) => !v); if (searchOpen) setQuery(''); }}
            className={`flex h-10 w-10 items-center justify-center rounded-full border-2 border-b-4 transition active:translate-y-0.5 ${searchOpen ? 'border-grape-300 bg-grape-100 text-grape-600 dark:border-grape-700 dark:bg-grape-700/30' : 'border-ink-200 bg-white text-ink-500 dark:border-ink-700 dark:bg-ink-900'}`}>
            {searchOpen ? <X size={18} strokeWidth={3} /> : <Search size={18} strokeWidth={3} />}
          </button>
        </div>
      </div>

      {searchOpen && (
        <label className="pop mt-4 flex items-center gap-2 rounded-full border-2 border-b-4 border-ink-200 bg-white px-5 py-3.5 focus-within:border-grape-400 dark:border-ink-700 dark:bg-ink-900">
          <Search size={18} className="shrink-0 text-ink-400" />
          <input autoFocus value={query} onChange={(e) => setQuery(e.target.value)}
            placeholder={`Buscar nesta seção… (ex.: viagem, passado, ${sectionModules[0]?.number ?? 1})`}
            aria-label={`Buscar módulo na seção ${section}`}
            className="w-full bg-transparent font-semibold outline-none" />
        </label>
      )}

      <header className={`relative mt-5 overflow-hidden rounded-[2rem] px-6 py-7 text-white ${colors.banner}`}>
        <div className="absolute -right-6 -top-8 select-none text-[8rem] opacity-10 floaty" aria-hidden>🇺🇸</div>
        <p className="chip bg-white/25 text-white">Seção {meta.num} · {section}</p>
        <h1 className="mt-3 font-display text-4xl font-black leading-none">{meta.title}</h1>
        <p className="mt-2 font-semibold text-white/90">{meta.desc}</p>
        <p className="mt-1 font-semibold">{meta.canDo}</p>
        <div className="mt-5 flex items-center gap-3">
          <div className="flex-1"><ProgressBar value={p.done} max={p.total} barClass="bg-white" trackClass="bg-black/25" /></div>
          <span className="text-sm font-extrabold">{p.pct}%</span>
        </div>
        <p className="mt-2 text-sm font-bold text-white/90">
          {p.modulesDone} de {p.modulesTotal} módulos concluídos · {p.done} de {p.total} passos
        </p>
        {nextInSection ? (
          <Link to={nextInSection.to} className="btn mt-5 w-full bg-white text-ink-900 shadow-[0_4px_0_0_rgb(0_0_0/0.25)] hover:bg-ink-50 active:translate-y-1 active:shadow-none">
            <Play size={18} fill="currentColor" /> Continuar de onde parei
          </Link>
        ) : p.complete && next ? (
          <Link to={next.to} className="btn mt-5 w-full bg-white text-ink-900 shadow-[0_4px_0_0_rgb(0_0_0/0.25)] hover:bg-ink-50 active:translate-y-1 active:shadow-none">
            <Play size={18} fill="currentColor" /> Seção concluída — continuar no {next.section}
          </Link>
        ) : null}
      </header>

      {section !== 'A1' && !progress.sectionUnlocks.includes(section) && !progress.settings.unlockAll && p.done === 0 && (
        <div className="mt-5 rounded-[1.75rem] border-2 border-b-4 border-honey-300 bg-honey-100 p-5 text-center dark:border-honey-500/40 dark:bg-honey-500/10">
          <p className="text-sm font-semibold">
            <strong>Seção ainda bloqueada?</strong> Você pode ver todos os módulos no mapa abaixo.
            Para abrir as lições direto, faça a prova do nível anterior (20 questões, nota mínima de 75% — até 5 erros).
          </p>
          <Link to={`/desbloquear/${section.toLowerCase()}`} className="btn-primary mt-4 w-full">
            Fazer prova para desbloquear o {section}
          </Link>
        </div>
      )}

      <div className="mt-5 flex gap-3">
        <Link to={`/leitura?secao=${section}`} className="btn-soft flex-1"><BookOpen size={17} /> Leitura e escuta do {section}</Link>
        <Link to={`/projeto/${section.toLowerCase()}`} className="btn-soft flex-1">
          <Flag size={17} /> Projeto{progress.projectsDone.includes(section) ? ' ✓' : ''}
        </Link>
      </div>

      {searching && !anyMatch && (
        <p className="mt-10 text-center font-semibold text-ink-400">
          Nenhum módulo da seção {section} combina com “{query.trim()}”.
        </p>
      )}

      {groups.map((group) => {
        const open = searching ? group.mods.length > 0 : !!openGroups[group.id];
        if (group.mods.length === 0) return null;
        return (
          <section key={group.id} className="mt-8">
            <button type="button"
              className="sticky top-[4.5rem] z-30 flex w-full items-center justify-between gap-4 rounded-full border-2 border-b-4 border-ink-200 bg-white px-5 py-3.5 text-left shadow-card transition active:translate-y-0.5 dark:border-ink-700 dark:bg-ink-900"
              onClick={() => setOpenGroups((prev) => ({ ...prev, [group.id]: !prev[group.id] }))}
              aria-expanded={open}>
              <h2 className="font-display text-lg font-black">{group.title}</h2>
              <span className="flex items-center gap-1 text-xs font-extrabold text-ink-400">
                {group.mods.length} módulos
                <ChevronDown size={20} strokeWidth={3} className={`${colors.text} transition-transform ${open ? 'rotate-180' : ''}`} />
              </span>
            </button>
            {open && (
              <div className="relative py-8">
                <div className="absolute bottom-14 left-1/2 top-14 -translate-x-1/2 border-l-4 border-dashed border-ink-300/50 dark:border-ink-700/70" aria-hidden />
                <div className="relative flex flex-col items-center gap-6">
                  {group.mods.map((mod, i) => renderNode(mod, i))}
                </div>
              </div>
            )}
          </section>
        );
      })}
    </div>
  );
}
