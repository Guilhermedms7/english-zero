import { Link } from 'react-router-dom';
import { BookOpen, Headphones, Mic, PenLine, Layers, SpellCheck } from 'lucide-react';
import { useProgress } from '../context/ProgressContext';
import { skillMetrics } from '../lib/skills';
import { ProgressBar } from './ui';

const ICONS: Record<string, typeof BookOpen> = {
  leitura: BookOpen, escuta: Headphones, escrita: PenLine,
  fala: Mic, vocabulario: Layers, gramatica: SpellCheck,
};

/** Painel de progresso por habilidade (métricas honestas, ver lib/skills). */
export default function SkillPanel() {
  const { progress } = useProgress();
  const metrics = skillMetrics(progress);
  return (
    <section aria-label="Progresso por habilidade" className="mt-10">
      <h2 className="font-display text-3xl font-extrabold">Progresso por habilidade</h2>
      <p className="mt-1 text-ink-500 dark:text-ink-300">
        O que cada número mede — e o que ele não mede. Sem dado, o painel mostra vazio, sem inventar.
      </p>
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {metrics.map((m) => {
          const Icon = ICONS[m.id] ?? BookOpen;
          const empty = m.done === 0;
          return (
            <article key={m.id} className="card p-5">
              <div className="flex items-center gap-2 font-bold">
                <Icon size={18} className="text-coral-500" /> {m.label}
              </div>
              {empty ? (
                <p className="mt-3 text-sm text-ink-500 dark:text-ink-300">{m.emptyHint}</p>
              ) : (
                <>
                  <p className="mt-3 text-2xl font-extrabold">
                    {m.done}{m.total > 0 && <span className="text-base text-ink-400"> / {m.total}</span>}
                    <span className="ml-2 text-sm font-bold text-ink-400">{m.unit}</span>
                  </p>
                  {m.total > 0 && <div className="mt-2"><ProgressBar value={m.done} max={m.total} /></div>}
                </>
              )}
              <p className="mt-3 text-xs leading-relaxed text-ink-400">{m.measures}</p>
              {m.id === 'leitura' && (
                <Link to="/leitura" className="mt-3 inline-block text-sm font-bold text-coral-500 hover:underline">
                  Abrir biblioteca de leitura
                </Link>
              )}
            </article>
          );
        })}
      </div>
    </section>
  );
}
