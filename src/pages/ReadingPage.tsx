import { useEffect, useMemo, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { ArrowLeft, BookOpen, CheckCircle2, Clock, Play } from 'lucide-react';
import { loadReading, loadReadingText, sentencesOf } from '../data/reading';
import { useProgress } from '../context/ProgressContext';
import { AudioBtn, ChoiceExercise, RevealTranslation } from '../components/ui';
import { speakSequence } from '../services/speech';
import { SECTIONS, parseSection } from '../lib/trail';
import type { ReadingText } from '../types';

/**
 * Leitura e escuta graduadas: biblioteca por seção (/leitura) e texto
 * aberto (/leitura/:textId) com áudio frase a frase, tradução oculta por
 * parágrafo, glossário e perguntas de compreensão.
 */
export default function ReadingPage() {
  const { textId } = useParams();
  return textId ? <ReadingTextPage textId={textId} /> : <ReadingLibrary />;
}

function ReadingLibrary() {
  const [params, setParams] = useSearchParams();
  const { progress } = useProgress();
  const section = parseSection(params.get('secao') ?? undefined) ?? 'A1';
  const [texts, setTexts] = useState<ReadingText[] | null>(null);

  useEffect(() => {
    let alive = true;
    setTexts(null);
    loadReading(section).then((t) => { if (alive) setTexts(t); });
    return () => { alive = false; };
  }, [section]);

  return (
    <div className="mx-auto max-w-5xl px-4 pb-24 pt-6">
      <Link to="/" className="inline-flex items-center gap-1 text-sm font-bold text-ink-500 hover:text-grape-600">
        <ArrowLeft size={16} /> Trilha
      </Link>
      <h1 className="mt-3 flex items-center gap-3 font-display text-4xl font-black">
        <BookOpen className="text-grape-500" /> Leitura e escuta graduadas
      </h1>
      <p className="mt-2 max-w-2xl text-ink-500 dark:text-ink-300">
        Textos que crescem com você: curtos no A1, artigos e entrevistas no B2 — só com o que
        já foi ensinado até aquela seção, com áudio, tradução oculta e perguntas.
        Concluídos: {progress.readingDone.length} de 32.
      </p>

      <nav className="mt-6 flex flex-wrap gap-2" aria-label="Seção da leitura">
        {SECTIONS.map(({ id }) => (
          <button key={id} type="button" aria-pressed={id === section}
            onClick={() => setParams({ secao: id })}
            className={`chip px-4 py-2 text-sm ${id === section ? 'bg-grape-600 hover:bg-grape-500 text-white shadow-[0_3px_0_0_#312e81]' : 'border-2 border-b-4 border-ink-200 bg-white text-ink-500 dark:border-ink-700 dark:bg-ink-900 dark:text-ink-300'}`}>
            {id}
          </button>
        ))}
      </nav>

      {!texts && <p className="mt-10">Carregando os textos do {section}…</p>}
      {texts && (
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          {texts.map((t) => {
            const done = progress.readingDone.includes(t.id);
            const words = t.paragraphs.reduce((n, p) => n + p.en.split(/\s+/).length, 0);
            return (
              <article key={t.id} className="card flex flex-col p-5">
                <p className="text-xs font-extrabold uppercase tracking-wider text-grape-500">
                  {t.section} · {t.genre}
                </p>
                <h2 className="mt-1 font-display text-xl font-bold leading-tight">
                  <Link to={`/leitura/${t.id}`} className="hover:text-grape-600">{t.title}</Link>
                </h2>
                <p className="mt-2 flex items-center gap-3 text-sm text-ink-400">
                  <span className="inline-flex items-center gap-1"><Clock size={14} /> ~{t.minutes} min</span>
                  <span>{words} palavras</span>
                  <span>{t.questions.length} perguntas</span>
                  {done && <span className="inline-flex items-center gap-1 font-bold text-mint-700"><CheckCircle2 size={14} /> concluído</span>}
                </p>
                <div className="mt-auto pt-4">
                  <Link to={`/leitura/${t.id}`} className="btn-primary inline-flex items-center gap-2">
                    {done ? 'Ler de novo' : 'Ler e ouvir'}
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}

function ReadingTextPage({ textId }: { textId: string }) {
  const { progress, addXp, completeReading } = useProgress();
  const [text, setText] = useState<ReadingText | null | undefined>(undefined);
  const [solved, setSolved] = useState<Record<number, boolean>>({});

  useEffect(() => {
    let alive = true;
    loadReadingText(textId).then((t) => { if (alive) setText(t ?? null); });
    return () => { alive = false; };
  }, [textId]);

  const allSentences = useMemo(
    () => text?.paragraphs.flatMap((p) => sentencesOf(p.en)) ?? [],
    [text],
  );

  if (text === undefined) return <div className="mx-auto max-w-3xl px-4 py-16 text-center"><p>Carregando o texto…</p></div>;
  if (!text) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <p className="mb-4">Texto não encontrado.</p>
        <Link to="/leitura" className="btn-primary">Voltar à biblioteca</Link>
      </div>
    );
  }

  const done = progress.readingDone.includes(text.id);
  const allSolved = text.questions.every((_, i) => solved[i]);

  return (
    <div className="mx-auto max-w-3xl px-4 pb-24 pt-6">
      <Link to={`/leitura?secao=${text.section}`} className="inline-flex items-center gap-1 text-sm font-bold text-ink-500 hover:text-grape-600">
        <ArrowLeft size={16} /> Leitura {text.section}
      </Link>
      <p className="mt-4 text-xs font-extrabold uppercase tracking-wider text-grape-500">
        {text.section} · {text.genre} · ~{text.minutes} min {done && '· concluído ✓'}
      </p>
      <h1 className="mt-1 font-display text-4xl font-black">{text.title}</h1>

      <button type="button" className="btn-soft mt-5"
        onClick={() => speakSequence(allSentences, { voice: progress.settings.voice, rate: progress.settings.rate, pauseMs: 300 })}>
        <Play size={17} /> Ouvir o texto inteiro
      </button>

      <div className="mt-8 space-y-6">
        {text.paragraphs.map((p, i) => (
          <div key={i} className="card p-5">
            <p className="text-lg leading-relaxed">{p.en}</p>
            <div className="mt-3 flex flex-wrap items-center gap-3">
              <AudioBtn sequence={sentencesOf(p.en)} label={`Ouvir o parágrafo ${i + 1}`} />
              <AudioBtn sequence={sentencesOf(p.en)} slow label={`Ouvir o parágrafo ${i + 1} devagar`} />
              <RevealTranslation pt={p.pt} />
            </div>
          </div>
        ))}
      </div>

      {text.glossary.length > 0 && (
        <section className="card mt-8 p-5" aria-label="Glossário">
          <h2 className="font-display text-xl font-bold">Glossário</h2>
          <ul className="mt-3 grid gap-2 sm:grid-cols-2">
            {text.glossary.map((g) => (
              <li key={g.en} className="flex items-center justify-between gap-3 rounded-2xl bg-ink-50 px-4 py-2 dark:bg-ink-800">
                <span><strong>{g.en}</strong> — {g.pt}</span>
                <AudioBtn text={g.en} />
              </li>
            ))}
          </ul>
        </section>
      )}

      <h2 className="mt-10 font-display text-2xl font-black">Você entendeu?</h2>
      <div className="mt-4 space-y-6">
        {text.questions.map((q, i) => (
          <div key={i} className="card p-6">
            <p className="mb-2 text-xs font-extrabold uppercase tracking-wider text-grape-500">{q.kind}</p>
            <ChoiceExercise
              prompt={q.prompt}
              options={q.options}
              answer={q.options[q.answer]}
              explanation={q.explanation}
              onSolved={(errors) => { setSolved((d) => ({ ...d, [i]: true })); addXp(Math.max(4, 10 - errors * 2)); }}
            />
          </div>
        ))}
      </div>

      <button type="button" className="btn-primary mt-8 w-full" disabled={!allSolved || done}
        onClick={() => completeReading(text.id)}>
        {done ? 'Texto concluído ✓' : allSolved ? 'Concluir leitura (+15 XP)' : 'Responda às perguntas para concluir'}
      </button>
    </div>
  );
}
