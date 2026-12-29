import { Link } from 'react-router-dom';
import { BookOpen, Headphones, Mic, PenLine, Layers, SpellCheck } from 'lucide-react';
import { useProgress } from '../context/ProgressContext';
import { skillMetrics } from '../lib/skills';
import { ProgressBar } from './ui';

const COLORS = ['text-grape-500', 'text-indigo-500', 'text-violet-500', 'text-purple-500', 'text-grape-400', 'text-indigo-400'];
const BARS = ['bg-grape-400', 'bg-indigo-400', 'bg-violet-400', 'bg-purple-400', 'bg-grape-300', 'bg-indigo-300'];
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
      <h2 className="font-display text-3xl font-black">Progresso por habilidade</h2>
      <p className="mt-1 text-ink-500 dark:text-ink-300">
        O que cada número mede — e o que ele não mede. Sem dado, o painel mostra vazio, sem inventar.
      </p>
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {metrics.map((m, mi) => {
          const Icon = ICONS[m.id] ?? BookOpen;
          const empty = m.done === 0;
          return (
            <article key={m.id} className="card p-5">
              <div className="flex items-center gap-2 font-extrabold">
                <Icon size={22} className={COLORS[mi % COLORS.length]} /> {m.label}
              </div>
              {empty ? (
                <p className="mt-3 text-sm text-ink-500 dark:text-ink-300">{m.emptyHint}</p>
              ) : (
                <>
                  <p className="mt-3 text-2xl font-extrabold">
                    {m.done}{m.total > 0 && <span className="text-base text-ink-400"> / {m.total}</span>}
                    <span className="ml-2 text-sm font-bold text-ink-400">{m.unit}</span>
                  </p>
                  {m.total > 0 && <div className="mt-2"><ProgressBar value={m.done} max={m.total} barClass={BARS[mi % BARS.length]} /></div>}
                </>
              )}
              <p className="mt-3 text-xs leading-relaxed text-ink-400">{m.measures}</p>
              {m.id === 'leitura' && (
                <Link to="/leitura" className="mt-3 inline-block text-sm font-extrabold uppercase tracking-wide text-grape-600 hover:underline dark:text-grape-300">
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
