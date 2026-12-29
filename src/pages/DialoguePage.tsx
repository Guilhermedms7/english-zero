import { useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowRight, PartyPopper, Play, X } from 'lucide-react';
import { metaById } from '../data/curriculum';
import { useModule } from '../lib/useContent';
import { AudioBtn, ChoiceExercise, ProgressBar, RevealTranslation, SpeakPractice } from '../components/ui';
import { useProgress } from '../context/ProgressContext';
import { speakSequence } from '../services/speech';
import { seeded, shuffle } from '../lib/core';

const AVATARS: Record<string, string> = { Ana: '🙋‍♀️', Tom: '🙋‍♂️', Maya: '💁‍♀️', 'Ms. Carter': '👩‍🏫' };

export default function DialoguePage() {
  const { moduleId = '' } = useParams();
  const navigate = useNavigate();
  const { progress, addXp, completeDialogue } = useProgress();
  const mod = useModule(moduleId);
  const [revealed, setRevealed] = useState(1);
  const [quizDone, setQuizDone] = useState<Record<number, boolean>>({});
  const [finished, setFinished] = useState(false);
  const [choiceIdx, setChoiceIdx] = useState<number | null>(null);

  // Perguntas de compreensão geradas das falas: "O que X disse?" com falas do próprio diálogo.
  const quiz = useMemo(() => {
    if (!mod) return [];
    const rng = seeded(`${mod.id}-dialogue`);
    const lines = mod.dialogue.lines.filter((l) => l.en.split(/\s+/).length >= 3);
    return shuffle(lines, rng).slice(0, 3).map((line) => {
      const others = shuffle(mod.dialogue.lines.filter((l) => l.en !== line.en), rng).slice(0, 2);
      return {
        prompt: `No diálogo, o que ${line.speaker} disse para dizer “${line.pt}”?`,
        options: shuffle([line.en, ...others.map((o) => o.en)], rng),
        answer: line.en,
        explanation: `${line.speaker}: “${line.en}” — ${line.pt}`,
        audio: line.en,
      };
    });
  }, [mod]);

  if (!metaById(moduleId)) return <div className="mx-auto max-w-2xl px-4 py-16 text-center"><Link className="btn-primary" to="/">Voltar à trilha</Link></div>;
  if (!mod) return <div className="mx-auto max-w-2xl px-4 py-16 text-center"><p>Carregando o diálogo…</p></div>;
  const lines = mod.dialogue.lines;
  const allRevealed = revealed >= lines.length;
  const quizComplete = quiz.every((_, i) => quizDone[i]);

  const playAll = () => {
    speakSequence(lines.map((l) => l.en), {
      voice: progress.settings.voice, rate: progress.settings.rate, pauseMs: 350,
    });
  };

  return (
    <div className="mx-auto min-h-screen max-w-2xl px-4 pb-36 pt-5">
      <div className="flex items-center gap-3">
        <Link to={`/trilha/${mod.section.toLowerCase()}`} aria-label={`Sair do diálogo e voltar à seção ${mod.section}`}
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-ink-400 transition hover:bg-ink-100 hover:text-ink-700 dark:hover:bg-ink-800">
          <X size={26} strokeWidth={3} />
        </Link>
        <div className="flex-1"><ProgressBar value={revealed} max={lines.length} /></div>
        <span className="text-sm font-extrabold text-ink-400">{Math.min(revealed, lines.length)}/{lines.length}</span>
      </div>
      <p className="mt-5 text-xs font-black uppercase tracking-widest text-grape-600 dark:text-grape-300">Seção {mod.section} · Módulo {mod.number} · Diálogo</p>
      <h1 className="mt-1 font-display text-3xl font-black leading-tight sm:text-4xl">{mod.dialogue.title}</h1>
      <p className="mt-1 text-lg font-semibold text-ink-500 dark:text-ink-300">{mod.dialogue.setting} A tradução nasce oculta — tente entender antes de revelar.</p>

      <div className="mt-6 space-y-4">
        {lines.slice(0, revealed).map((line, i) => {
          const isAna = line.speaker === 'Ana';
          return (
            <div key={i} className={`pop flex gap-3 ${isAna ? 'flex-row-reverse' : ''}`}>
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border-2 border-grape-300 bg-grape-100 dark:border-grape-700 dark:bg-grape-700/30 text-2xl " aria-hidden>
                {AVATARS[line.speaker] ?? '🗣️'}
              </span>
              <div className={`max-w-[80%] rounded-3xl p-4 ${isAna ? 'rounded-tr-md border-2 border-grape-700 bg-grape-600 text-white shadow-[0_3px_0_0_#312e81]' : 'card rounded-tl-md'}`}>
                <p className={`text-xs font-extrabold uppercase tracking-wide ${isAna ? 'text-grape-200' : 'text-grape-600 dark:text-grape-300'}`}>{line.speaker}</p>
                <p className="mt-1 font-bold leading-relaxed">{line.en}</p>
                <div className="mt-2 flex items-center gap-3">
                  <AudioBtn text={line.en} />
                  <AudioBtn text={line.en} slow />
                  <RevealTranslation pt={line.pt} />
                </div>
                {isAna && <SpeakPractice target={line.en} compact />}
              </div>
            </div>
          );
        })}
      </div>

{mod.dialogue.choice && revealed > mod.dialogue.choice.afterLine && choiceIdx === null && (
        <div className="pop mt-6">
          <p className="font-bold">{mod.dialogue.choice.prompt}</p>
          <div className="mt-4 grid gap-3">
            {mod.dialogue.choice.options.map((opt, i) => (
              <button key={opt.en} type="button" onClick={() => setChoiceIdx(i)}
                className="option">
                {opt.en}
                <span className="mt-1 block text-sm font-medium text-ink-400">{opt.pt}</span>
              </button>
            ))}
          </div>
        </div>
      )}
      {mod.dialogue.choice && choiceIdx !== null && (
        <div className="mt-6 space-y-4">
          {(() => {
            const opt = mod.dialogue.choice.options[choiceIdx];
            return (
              <>
                <div className="pop flex flex-row-reverse gap-3">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border-2 border-grape-300 bg-grape-100 dark:border-grape-700 dark:bg-grape-700/30 text-2xl " aria-hidden>🙋‍♀️</span>
                  <div className="max-w-[80%] rounded-3xl rounded-tr-md bg-ink-900 p-4 text-white">
                    <p className="text-xs font-extrabold uppercase tracking-wide text-grape-200">Ana (sua escolha)</p>
                    <p className="mt-1 font-bold leading-relaxed">{opt.en}</p>
                    <div className="mt-2 flex items-center gap-3">
                      <AudioBtn text={opt.en} /><AudioBtn text={opt.en} slow />
                      <RevealTranslation pt={opt.pt} />
                    </div>
                  </div>
                </div>
                <div className="pop flex gap-3">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border-2 border-grape-300 bg-grape-100 dark:border-grape-700 dark:bg-grape-700/30 text-2xl " aria-hidden>
                    {AVATARS[opt.replySpeaker] ?? '🗣️'}
                  </span>
                  <div className="card max-w-[80%] rounded-3xl rounded-tl-md p-4">
                    <p className="text-xs font-extrabold uppercase tracking-wide text-grape-600 dark:text-grape-300">{opt.replySpeaker}</p>
                    <p className="mt-1 font-bold leading-relaxed">{opt.replyEn}</p>
                    <div className="mt-2 flex items-center gap-3">
                      <AudioBtn text={opt.replyEn} /><AudioBtn text={opt.replyEn} slow />
                      <RevealTranslation pt={opt.replyPt} />
                    </div>
                  </div>
                </div>
              </>
            );
          })()}
        </div>
      )}

      {!allRevealed && (
        <div className="fixed inset-x-0 bottom-0 z-30 border-t-2 border-ink-200 bg-[#eef2ff]/95 backdrop-blur dark:border-ink-800 dark:bg-ink-950/95">
          <div className="mx-auto max-w-2xl px-4 py-4">
            <button type="button" className="btn-primary w-full py-4 text-base" onClick={() => setRevealed(revealed + 1)}>
              Próxima fala <ArrowRight size={18} strokeWidth={3} />
            </button>
          </div>
        </div>
      )}

      {allRevealed && !finished && (
        <div className="mt-8 space-y-6">
          <button type="button" className="btn-soft w-full" onClick={playAll}><Play size={17} /> Ouvir o diálogo inteiro</button>
          <h2 className="font-display text-2xl font-black">Você entendeu?</h2>
          {quiz.map((q, i) => (
            <div key={i}>
              <ChoiceExercise
                prompt={q.prompt} options={q.options} answer={q.answer} explanation={q.explanation}
                onSolved={(errors) => { setQuizDone((d) => ({ ...d, [i]: true })); addXp(Math.max(4, 10 - errors * 2)); }}
              />
            </div>
          ))}
          <button type="button" className="btn-primary w-full" disabled={!quizComplete}
            onClick={() => { completeDialogue(mod.id); setFinished(true); }}>
            Concluir diálogo
          </button>
        </div>
      )}

      {finished && (
        <div className="pop mt-10 text-center">
          <PartyPopper className="mx-auto text-grape-500" size={52} />
          <h2 className="mt-3 font-display text-3xl font-black">Módulo {mod.number} concluído!</h2>
          <p className="mt-2 text-ink-500 dark:text-ink-300">{mod.goal}</p>
          <button type="button" className="btn-primary mt-6" onClick={() => navigate(`/trilha/${mod.section.toLowerCase()}`)}>Voltar à seção {mod.section}</button>
        </div>
      )}
    </div>
  );
}
