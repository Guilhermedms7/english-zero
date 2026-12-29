import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, BookOpenText, Search } from 'lucide-react';
import { moduleLabel, STATS } from '../data/curriculum';
import { useAllModules, useAllVocab } from '../lib/useContent';
import { AudioBtn } from '../components/ui';

export function VocabPage() {
  const [query, setQuery] = useState('');
  const [section, setSection] = useState<'all' | 'A1' | 'A2' | 'B1' | 'B2'>('all');
  const allVocab = useAllVocab();
  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    return (allVocab ?? []).filter((v) =>
      (section === 'all' || v.section === section) &&
      (!q || v.en.toLowerCase().includes(q) || v.pt.toLowerCase().includes(q)),
    ).slice(0, 300);
  }, [allVocab, query, section]);

  return (
    <div className="mx-auto max-w-5xl px-4 pb-24 pt-6">
      <Link to="/" className="inline-flex items-center gap-1 text-sm font-bold text-ink-500 hover:text-grape-600"><ArrowLeft size={16} /> Trilha</Link>
      <h1 className="mt-3 font-display text-4xl font-black">Vocabulário do curso</h1>
      <p className="mt-2 text-ink-500 dark:text-ink-300">{STATS.vocab} palavras e expressões ensinadas na trilha, na ordem em que aparecem.</p>
      <div className="mt-6 flex flex-wrap gap-3">
        <label className="flex min-w-64 flex-1 items-center gap-2 rounded-2xl border-2 border-ink-100 bg-white px-4 py-3 dark:border-ink-700 dark:bg-ink-900">
          <Search size={18} className="text-ink-400" />
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Buscar em inglês ou português…"
            className="w-full bg-transparent font-semibold outline-none" />
        </label>
        {(['all', 'A1', 'A2', 'B1', 'B2'] as const).map((s) => (
          <button key={s} type="button" onClick={() => setSection(s)}
            className={`chip px-5 py-3 text-sm transition ${section === s ? 'bg-grape-600 hover:bg-grape-500 text-white shadow-[0_3px_0_0_#3730a3]' : 'bg-ink-100 text-ink-600 hover:bg-grape-100 hover:text-grape-700 dark:bg-ink-800 dark:text-ink-200 dark:hover:bg-grape-700/30 dark:hover:text-grape-200'}`}>
            {s === 'all' ? 'Tudo' : s}
          </button>
        ))}
      </div>
      <p className="mt-4 text-sm font-bold text-ink-400">{results.length} resultado(s){results.length === 300 ? ' (mostrando os 300 primeiros)' : ''}</p>
      <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {results.map((v) => (
          <div key={v.id} className="card p-4">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="font-extrabold">{v.en} <span className="text-xs font-semibold text-ink-400">{v.ipa}</span></p>
                <p className="text-sm"><span className="font-bold text-grape-600 dark:text-grape-300">{v.pt}</span> · {v.pos} · {v.section}</p>
              </div>
              <AudioBtn text={v.en} />
            </div>
            <p className="mt-2 text-sm">{v.exampleEn}</p>
            <p className="text-xs text-ink-400">{v.examplePt}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

export function GrammarPage() {
  const [open, setOpen] = useState<string | null>(null);
  const modules = useAllModules();
  return (
    <div className="mx-auto max-w-4xl px-4 pb-24 pt-6">
      <Link to="/" className="inline-flex items-center gap-1 text-sm font-bold text-ink-500 hover:text-grape-600"><ArrowLeft size={16} /> Trilha</Link>
      <h1 className="mt-3 flex items-center gap-3 font-display text-4xl font-black"><BookOpenText className="text-grape-500" /> Gramática A1–B2</h1>
      <p className="mt-2 text-ink-500 dark:text-ink-300">Todos os tópicos da trilha, na ordem em que são ensinados. Toque para reler a teoria e os exemplos.</p>
      {(['A1', 'A2', 'B1', 'B2'] as const).map((section) => (
        <section key={section} className="mt-10">
          <h2 className="font-display text-2xl font-extrabold">{{ A1: 'Seção 1 · A1', A2: 'Seção 2 · A2', B1: 'Seção 3 · B1', B2: 'Seção 4 · B2' }[section]}</h2>
          <div className="mt-4 space-y-3">
            {(modules ?? []).filter((m) => m.section === section).map((mod) => (
              <div key={mod.id} className="card overflow-hidden">
                <button type="button" className="flex w-full items-center gap-4 p-5 text-left"
                  onClick={() => setOpen(open === mod.id ? null : mod.id)}>
                  <span className="text-3xl" aria-hidden>{mod.icon}</span>
                  <span className="flex-1">
                    <span className="block text-xs font-extrabold uppercase tracking-wider text-grape-500">{moduleLabel(mod)}</span>
                    <span className="font-display text-xl font-bold">{mod.title}</span>
                    <span className="block text-sm text-ink-500 dark:text-ink-300">{mod.lessons.map((l) => l.focus).join(' · ')}</span>
                  </span>
                  <span className="font-extrabold text-ink-300">{open === mod.id ? '−' : '+'}</span>
                </button>
                {open === mod.id && (
                  <div className="space-y-6 border-t border-ink-100 p-5 dark:border-ink-800">
                    {mod.lessons.map((lesson, i) => (
                      <div key={i}>
                        <h3 className="font-bold">{lesson.title}</h3>
                        {lesson.theory.map((p, j) => <p key={j} className="mt-2 text-sm leading-relaxed">{p}</p>)}
                        <ul className="mt-3 space-y-2">
                          {lesson.examples.map((ex, j) => (
                            <li key={j} className="flex items-center gap-3 rounded-xl bg-ink-50 px-4 py-2 text-sm dark:bg-ink-800">
                              <AudioBtn text={ex.en} />
                              <span><strong>{ex.en}</strong> <span className="text-ink-400">— {ex.pt}</span></span>
                            </li>
                          ))}
                        </ul>
                        <Link to={`/licao/${mod.id}/${i + 1}`} className="mt-3 inline-block text-sm font-extrabold text-grape-600 underline dark:text-grape-300">
                          Fazer esta lição →
                        </Link>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
