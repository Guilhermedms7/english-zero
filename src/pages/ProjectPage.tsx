import { useState } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Eye, Target } from 'lucide-react';
import { PROJECTS } from '../data/projects';
import { useProgress } from '../context/ProgressContext';
import { AudioBtn, RevealTranslation } from '../components/ui';
import { parseSection, sectionPath } from '../lib/trail';

/**
 * Projeto de fim de seção: tarefa concreta + roteiro + rubrica de
 * autoavaliação. Sem correção automática fingida — quem avalia é o aluno,
 * comparando com o modelo depois de tentar.
 */
export default function ProjectPage() {
  const { section: raw } = useParams();
  const section = parseSection(raw);
  const { progress, completeProject } = useProgress();
  const [text, setText] = useState('');
  const [checked, setChecked] = useState<boolean[]>([]);
  const [showModel, setShowModel] = useState(false);

  if (!section) return <Navigate to="/" replace />;
  const project = PROJECTS[section];
  const done = progress.projectsDone.includes(section);
  const words = text.trim() ? text.trim().split(/\s+/).length : 0;
  const allChecked = project.rubric.every((_, i) => checked[i]);
  const canFinish = words >= project.minWords && allChecked;

  return (
    <div className="mx-auto max-w-3xl px-4 pb-24 pt-6">
      <Link to={sectionPath(section)} className="inline-flex items-center gap-1 text-sm font-bold text-ink-500 hover:text-coral-500">
        <ArrowLeft size={16} /> Seção {section}
      </Link>
      <p className="mt-4 text-xs font-extrabold uppercase tracking-wider text-coral-500">
        Projeto da Seção {section} {done && '· concluído ✓'}
      </p>
      <h1 className="mt-1 flex items-center gap-3 font-display text-4xl font-extrabold">
        <Target className="text-coral-500" /> {project.title}
      </h1>
      <p className="mt-2 text-ink-500 dark:text-ink-300">{project.goal}</p>

      <section className="card mt-8 p-6" aria-label="Roteiro do projeto">
        <h2 className="font-display text-xl font-bold">Roteiro</h2>
        <ol className="mt-3 list-decimal space-y-2 pl-5">
          {project.steps.map((s) => <li key={s}>{s}</li>)}
        </ol>
        <p className="mt-4 text-sm font-bold text-ink-400">Começos de frase que ajudam:</p>
        <div className="mt-2 flex flex-wrap gap-2">
          {project.prompts.map((p) => (
            <span key={p} className="chip bg-ink-100 px-3 py-1.5 text-sm dark:bg-ink-800">{p}</span>
          ))}
        </div>
      </section>

      <section className="mt-8" aria-label="Seu texto">
        <label htmlFor="project-text" className="font-display text-xl font-bold">
          Seu texto <span className="text-sm font-semibold text-ink-400">({words} / {project.minWords} palavras no mínimo)</span>
        </label>
        <textarea
          id="project-text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          rows={10}
          placeholder="Write in English here…"
          className="mt-3 w-full rounded-3xl border-2 border-ink-200 bg-white p-5 font-medium leading-relaxed outline-none focus:border-ink-900 dark:border-ink-700 dark:bg-ink-900"
        />
        <p className="mt-2 text-sm text-ink-400">
          Ninguém corrige este texto automaticamente — a avaliação é sua, com a rubrica abaixo e o modelo.
          Depois de escrever, leia em voz alta: é a parte de fala do projeto.
        </p>
      </section>

      <section className="card mt-8 p-6" aria-label="Rubrica de autoavaliação">
        <h2 className="font-display text-xl font-bold">Autoavaliação honesta</h2>
        <div className="mt-4 space-y-3">
          {project.rubric.map((r, i) => (
            <label key={r} className="flex cursor-pointer items-start gap-3 rounded-2xl bg-ink-50 p-4 dark:bg-ink-800">
              <input
                type="checkbox"
                checked={!!checked[i]}
                onChange={(e) => setChecked((c) => { const n = [...c]; n[i] = e.target.checked; return n; })}
                className="mt-1 h-5 w-5 accent-coral-500"
              />
              <span className="font-medium">{r}</span>
            </label>
          ))}
        </div>
      </section>

      <section className="mt-8" aria-label="Texto-modelo">
        {!showModel ? (
          <button type="button" className="btn-soft" disabled={words < 20}
            onClick={() => setShowModel(true)}>
            <Eye size={17} /> {words < 20 ? 'Escreva um pouco antes de ver o modelo' : 'Ver o texto-modelo'}
          </button>
        ) : (
          <div className="card pop p-6">
            <h2 className="font-display text-xl font-bold">Texto-modelo</h2>
            <p className="mt-3 leading-relaxed">{project.modelEn}</p>
            <div className="mt-3 flex items-center gap-3">
              <AudioBtn text={project.modelEn} />
              <RevealTranslation pt={project.modelPt} />
            </div>
            <p className="mt-3 text-sm text-ink-400">
              Compare estrutura e conectores com o seu texto — não precisa ficar igual, precisa cumprir o objetivo.
            </p>
          </div>
        )}
      </section>

      <button type="button" className="btn-primary mt-8 w-full" disabled={!canFinish || done}
        onClick={() => completeProject(section)}>
        {done
          ? 'Projeto concluído ✓'
          : canFinish
            ? 'Concluir projeto (+40 XP)'
            : `Para concluir: ${project.minWords}+ palavras e a rubrica completa`}
      </button>
      {done && (
        <p className="mt-4 flex items-center gap-2 font-semibold text-mint-700">
          <CheckCircle2 size={18} /> Projeto registrado no seu progresso. Refaça quando quiser para comparar.
        </p>
      )}
    </div>
  );
}
