import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Clock, PenLine, Trophy } from 'lucide-react';
import { MODULE_META } from '../data/curriculum';
import { loadModules } from '../data/content';
import type { CourseModule } from '../types';
import { AudioBtn, ProgressBar } from '../components/ui';
import { shuffle } from '../lib/core';
import { useProgress } from '../context/ProgressContext';

interface Question {
  section: string;
  prompt: string;
  audio?: string;
  options: string[];
  answer: string;
  explanation: string;
}

type ExamKind = 'a1' | 'a2' | 'b1' | 'b2';
const EXAM_MAX_MODULE: Record<ExamKind, number> = { a1: 20, a2: 40, b1: 60, b2: 80 };

function buildExam(mods: CourseModule[]): Question[] {
  const checks = mods.flatMap((m) => m.lessons.flatMap((l) => l.checks.map((c) => ({
    section: c.audio ? 'Escuta' : 'Gramática e vocabulário',
    prompt: c.prompt,
    audio: c.audio,
    options: shuffle(c.options),
    answer: c.options[c.answer],
    explanation: c.explanation,
  }))));
  const listening = shuffle(mods.flatMap((m) => m.dialogue.lines)).slice(0, 5).map((line) => {
    const others = shuffle(mods.flatMap((m) => m.dialogue.lines).filter((l) => l.pt !== line.pt)).slice(0, 2);
    return {
      section: 'Escuta',
      prompt: 'Ouça a frase. O que ela significa?',
      audio: line.en,
      options: shuffle([line.pt, ...others.map((o) => o.pt)]),
      answer: line.pt,
      explanation: `“${line.en}” — ${line.pt}`,
    };
  });
  return [...shuffle(checks).slice(0, 15), ...listening].sort((a, b) => a.section.localeCompare(b.section));
}

const WRITING = {
  a1: {
    prompt: 'Write about you and your family. (25–35 words) — Escreva sobre você e sua família: nome, país, idade, trabalho/estudos e uma coisa que você gosta.',
    model: 'Hello! My name is Ana and I am from Brazil. I am twenty-five years old. I am a student and I work in a school. I like music and I love my family. My mother is a teacher.',
  },
  a2: {
    prompt: 'Write an email to a friend about a trip. (25–40 words) — Conte para onde você foi, o que fez e o que vai fazer no próximo fim de semana.',
    model: 'Hi Tom! Last weekend I went to the beach with Maya. We swam, ate fish and took lots of photos. It was great! Next Saturday, I am going to visit my family. See you soon, Ana.',
  },
  b1: {
    prompt: 'Write about a change in your life. (80–100 words) — Conte algo que você costumava fazer, o que mudou e o que você tem feito ultimamente.',
    model: 'When I lived in Brazil, I used to drive everywhere. Since I moved to the United States, I have been walking to work almost every day. At first it was hard, but now I feel healthier and I have saved a lot of money. I have also been studying English in the evening, and my speaking has improved a lot.',
  },
  b2: {
    prompt: 'Write a short opinion text. (120–150 words) — Working from home: advantages and disadvantages. Dê sua opinião com argumentos e conectores formais.',
    model: 'Working from home has become common, and in my opinion its advantages outweigh the disadvantages. Firstly, employees save time and money because they do not need to travel every day. Furthermore, many people concentrate better in a quiet environment. However, remote work can make communication harder, and some workers feel isolated. Nevertheless, if companies organize regular meetings and clear goals, these problems can be reduced. In conclusion, working from home is a positive change, as long as it is well managed.',
  },
};

export default function ExamPage() {
  const { progress, saveExam, addXp } = useProgress();
  const [kind, setKind] = useState<ExamKind | null>(null);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [seconds, setSeconds] = useState(0);
  const [finished, setFinished] = useState(false);
  const [writing, setWriting] = useState('');
  const [showModel, setShowModel] = useState(false);
  const timer = useRef<number>();

  useEffect(() => {
    if (!kind || finished) return;
    timer.current = window.setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => window.clearInterval(timer.current);
  }, [kind, finished]);

  const start = async (k: ExamKind) => {
    // Só baixa o conteúdo das seções que o simulado cobre.
    const ids = MODULE_META.filter((m) => m.number <= EXAM_MAX_MODULE[k]).map((m) => m.id);
    const mods = await loadModules(ids);
    setKind(k); setQuestions(buildExam(mods)); setAnswers({}); setSeconds(0); setFinished(false); setWriting(''); setShowModel(false);
  };

  const score = useMemo(() => questions.filter((q, i) => answers[i] === q.answer).length, [questions, answers]);
  const pct = questions.length ? Math.round((score / questions.length) * 100) : 0;
  const words = writing.trim() ? writing.trim().split(/\s+/).length : 0;
  const mm = String(Math.floor(seconds / 60)).padStart(2, '0');
  const ss = String(seconds % 60).padStart(2, '0');

  if (!kind) {
    return (
      <div className="mx-auto max-w-4xl px-4 pb-24 pt-6">
        <Link to="/" className="inline-flex items-center gap-1 text-sm font-bold text-ink-500 hover:text-grape-600"><ArrowLeft size={16} /> Trilha</Link>
        <h1 className="mt-3 flex items-center gap-3 font-display text-4xl font-black"><Trophy className="text-grape-500" /> Simulados</h1>
        <p className="mt-2 max-w-2xl text-ink-500 dark:text-ink-300">
          20 questões cronometradas (gramática, vocabulário e escuta) + uma escrita, no espírito dos
          exames de cada nível — mas sem aval oficial e sem promessa de nota. É um termômetro honesto.
        </p>
        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          {([['a1', 'Checkpoint A1', 'Módulos 1–20 · Seção 1'], ['a2', 'Simulado A2', 'Módulos 1–40 · Seções 1–2'], ['b1', 'Simulado B1', 'Módulos 1–60 · Seções 1–3'], ['b2', 'Simulado final B2', 'Módulos 1–80 · curso inteiro']] as const).map(([k, title, sub]) => (
            <div key={k} className="card p-6">
              <h2 className="font-display text-2xl font-black">{title}</h2>
              <p className="mt-1 text-sm text-ink-500 dark:text-ink-300">{sub}</p>
              {progress.examBest[k] !== undefined && <p className="mt-3 chip bg-mint-100 text-mint-700">Seu melhor: {progress.examBest[k]}%</p>}
              <button type="button" className="btn-primary mt-5 w-full" onClick={() => start(k)}>Começar (20 questões)</button>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-4 pb-24 pt-6">
      <div className="flex items-center justify-between">
        <button type="button" className="inline-flex items-center gap-1 text-sm font-bold text-ink-500" onClick={() => setKind(null)}>
          <ArrowLeft size={16} /> Simulados
        </button>
        <span className="chip bg-ink-900 px-4 py-2 text-white dark:bg-ink-100 dark:text-ink-900"><Clock size={14} /> {mm}:{ss}</span>
      </div>
      <h1 className="mt-3 font-display text-3xl font-extrabold">{{ a1: 'Checkpoint A1', a2: 'Simulado A2', b1: 'Simulado B1', b2: 'Simulado final B2' }[kind]}</h1>
      <div className="mt-4"><ProgressBar value={Object.keys(answers).length} max={questions.length} /></div>

      <div className="mt-6 space-y-5">
        {questions.map((q, i) => (
          <div key={i} className="card p-6">
            <p className="text-xs font-extrabold uppercase tracking-wider text-grape-500">{q.section} · Questão {i + 1}</p>
            <div className="mt-2 flex items-start gap-3">
              <p className="flex-1 font-bold">{q.prompt}</p>
              {q.audio && <AudioBtn text={q.audio} />}
            </div>
            <div className="mt-4 grid gap-2">
              {q.options.map((opt) => {
                const picked = answers[i] === opt;
                const showRight = finished && opt === q.answer;
                const showWrong = finished && picked && opt !== q.answer;
                return (
                  <button key={opt} type="button" disabled={finished}
                    onClick={() => setAnswers({ ...answers, [i]: opt })}
                    className={`rounded-2xl border-2 px-5 py-3 text-left font-semibold transition ${
                      showRight ? 'border-mint-500 bg-mint-100 dark:bg-ink-800'
                      : showWrong ? 'border-coral-500 bg-coral-50 dark:bg-ink-800'
                      : picked ? 'border-ink-900 bg-ink-50 dark:border-ink-100 dark:bg-ink-800'
                      : 'border-ink-100 hover:border-ink-400 dark:border-ink-700'}`}>
                    {opt}
                  </button>
                );
              })}
            </div>
            {finished && <p className="mt-3 text-sm text-ink-500 dark:text-ink-300">{q.explanation}</p>}
          </div>
        ))}
      </div>

      <section className="card mt-6 p-6">
        <h2 className="flex items-center gap-2 font-display text-2xl font-black"><PenLine className="text-grape-500" /> Escrita</h2>
        <p className="mt-2 font-semibold">{WRITING[kind].prompt}</p>
        <textarea value={writing} onChange={(e) => setWriting(e.target.value)} rows={5}
          placeholder="Write here…"
          className="mt-4 w-full rounded-2xl border-2 border-ink-100 bg-white p-4 font-medium outline-none focus:border-ink-900 dark:border-ink-700 dark:bg-ink-900" />
        <p className="mt-2 text-sm font-bold text-ink-400">{words} palavras</p>
        <p className="mt-2 text-sm text-ink-500 dark:text-ink-300">
          Sem correção automática de texto livre: compare com o modelo e confira — começo/meio/fim,
          verbos no tempo certo, maiúscula no início e ponto no fim.
        </p>
        {!showModel
          ? <button type="button" className="btn-soft mt-4" onClick={() => setShowModel(true)}>Ver texto-modelo</button>
          : <p className="mt-4 rounded-2xl border border-honey-200 bg-honey-100 p-4 font-medium text-ink-800 dark:border-honey-500/30 dark:bg-honey-500/10 dark:text-ink-100">{WRITING[kind].model}</p>}
      </section>

      {!finished ? (
        <button type="button" className="btn-primary mt-6 w-full" disabled={Object.keys(answers).length < questions.length}
          onClick={() => { setFinished(true); saveExam(kind, pct); addXp(30); }}>
          Entregar simulado ({Object.keys(answers).length}/{questions.length} respondidas)
        </button>
      ) : (
        <div className="card pop mt-6 p-8 text-center">
          <Trophy className="mx-auto text-grape-500" size={44} />
          <h2 className="mt-3 font-display text-4xl font-black">{pct}%</h2>
          <p className="mt-2 text-ink-500 dark:text-ink-300">
            {score} de {questions.length} em {mm}:{ss}.{' '}
            {pct >= 85 ? 'Base muito sólida — você está pronto(a) para o próximo nível.'
              : pct >= 65 ? 'Bom caminho! Revise as explicações acima e os flashcards vencidos.'
              : 'Sem drama: volte aos módulos das questões erradas e tente de novo em alguns dias.'}
          </p>
          <button type="button" className="btn-primary mt-6" onClick={() => start(kind)}>Fazer outro simulado</button>
        </div>
      )}
    </div>
  );
}
