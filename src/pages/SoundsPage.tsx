import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Ear } from 'lucide-react';
import { SOUND_GROUPS } from '../data/alphabet';
import { AudioBtn, ChoiceExercise } from '../components/ui';
import { shuffle } from '../lib/core';
import { useProgress } from '../context/ProgressContext';
import { preloadAudio } from '../services/speech';

export default function SoundsPage() {
  const { addXp } = useProgress();
  const [quizKey, setQuizKey] = useState(0);
  const quiz = useMemo(() => {
    const group = SOUND_GROUPS[Math.floor(Math.random() * SOUND_GROUPS.length)];
    const pair = group.pairs[Math.floor(Math.random() * group.pairs.length)];
    const heard = Math.random() < 0.5 ? pair.a : pair.b;
    return { group, pair, heard, options: shuffle([pair.a, pair.b]) };
  }, [quizKey]);

  // O par do quiz é o áudio mais clicado da página: pré-carrega os dois.
  useEffect(() => { preloadAudio([quiz.pair.a, quiz.pair.b]); }, [quiz]);

  return (
    <div className="mx-auto max-w-5xl px-4 pb-24 pt-6">
      <Link to="/" className="inline-flex items-center gap-1 text-sm font-bold text-ink-500 hover:text-grape-600">
        <ArrowLeft size={16} /> Trilha
      </Link>
      <h1 className="mt-3 font-display text-4xl font-black">Sons que pegam o brasileiro</h1>
      <p className="mt-2 max-w-2xl text-ink-500 dark:text-ink-300">
        Não é sobre “falar sem sotaque”: é sobre ser entendido. Estes são os sons que o português não tem
        (ou faz diferente) e que mais causam mal-entendido.
      </p>

      <section className="card mt-8 p-6 sm:p-8">
        <h2 className="flex items-center gap-2 font-display text-2xl font-black"><Ear className="text-grape-500" /> Ouça e diferencie</h2>
        <p className="mt-1 text-sm text-ink-500 dark:text-ink-300">Par mínimo de: {quiz.group.title}</p>
        <div className="mt-5">
          <ChoiceExercise
            key={quizKey}
            prompt="Qual palavra você ouviu?"
            audio={quiz.heard}
            options={quiz.options}
            answer={quiz.heard}
            explanation={`Você ouviu “${quiz.heard}”. Compare: ${quiz.pair.a} (${quiz.pair.aPt}) × ${quiz.pair.b} (${quiz.pair.bPt}).`}
            onSolved={(errors) => addXp(Math.max(4, 10 - errors * 2))}
          />
        </div>
        <button type="button" className="btn-soft mt-5" onClick={() => setQuizKey(quizKey + 1)}>Outro par</button>
      </section>

      <div className="mt-8 grid gap-5 md:grid-cols-2">
        {SOUND_GROUPS.map((g) => (
          <article key={g.id} className="card p-6">
            <p className="chip bg-ink-900 text-white dark:bg-ink-100 dark:text-ink-900">{g.ipa}</p>
            <h2 className="mt-3 font-display text-2xl font-black">{g.title}</h2>
            <p className="mt-2 text-sm leading-relaxed text-ink-600 dark:text-ink-200">{g.explainPt}</p>
            <p className="mt-3 rounded-2xl border border-honey-200 bg-honey-100 p-3 text-sm font-medium text-ink-800 dark:border-honey-500/30 dark:bg-honey-500/10 dark:text-ink-100">👄 {g.mouthTip}</p>
            <div className="mt-4 space-y-2">
              {g.pairs.map((p) => (
                <div key={p.a + p.b} className="flex items-center gap-3 rounded-2xl bg-ink-50 px-4 py-3 dark:bg-ink-800">
                  <AudioBtn text={p.a} />
                  <span className="font-bold">{p.a}</span><span className="text-xs text-ink-400">{p.aPt}</span>
                  <span className="mx-1 text-ink-300">×</span>
                  <AudioBtn text={p.b} />
                  <span className="font-bold">{p.b}</span><span className="text-xs text-ink-400">{p.bPt}</span>
                </div>
              ))}
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              {g.words.map((w) => (
                <span key={w.en} className="chip bg-ink-100 py-2 text-sm dark:bg-ink-800">
                  {w.en} <span className="font-medium text-ink-400">· {w.pt}</span>
                  <AudioBtn text={w.en} />
                </span>
              ))}
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
