import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Lightbulb, Mic, PartyPopper, X } from 'lucide-react';
import { metaById } from '../data/curriculum';
import { loadModulesBefore, vocabOf } from '../data/content';
import { useModule } from '../lib/useContent';
import type { VocabItem } from '../types';
import { AudioBtn, ChoiceExercise, PracticeExercise, ProgressBar, RevealTranslation, SpeakPractice } from '../components/ui';
import { lessonPractice, type Practice } from '../lib/exercises';
import { useProgress } from '../context/ProgressContext';
import { speak } from '../services/speech';

type Step =
  | { kind: 'theory' }
  | { kind: 'vocab' }
  | { kind: 'check'; index: number }
  | { kind: 'practice'; index: number }
  | { kind: 'shadowing' }
  | { kind: 'done' };

export default function LessonPage() {
  const { moduleId = '', lessonNum = '1' } = useParams();
  const navigate = useNavigate();
  const { progress, addXp, completeLesson } = useProgress();
  const mod = useModule(moduleId);
  const [taughtBefore, setTaughtBefore] = useState<VocabItem[]>([]);
  useEffect(() => {
    let alive = true;
    loadModulesBefore(moduleId).then((mods) => { if (alive) setTaughtBefore(vocabOf(mods)); });
    return () => { alive = false; };
  }, [moduleId]);
  const lessonIdx = Number(lessonNum) - 1;
  const [stepIdx, setStepIdx] = useState(0);
  const [solved, setSolved] = useState<Record<number, boolean>>({});
  const [xpEarned, setXpEarned] = useState(0);

  const practice: Practice[] = useMemo(() => {
    if (!mod) return [];
    return lessonPractice(mod, lessonIdx, taughtBefore);
  }, [mod, lessonIdx, taughtBefore]);

  if (!metaById(moduleId)) {
    return <div className="mx-auto max-w-2xl px-4 py-16 text-center"><p>Lição não encontrada.</p><Link className="btn-primary mt-4" to="/">Voltar à trilha</Link></div>;
  }
  if (!mod || !mod.lessons[lessonIdx]) {
    return <div className="mx-auto max-w-2xl px-4 py-16 text-center"><p>Carregando a lição…</p></div>;
  }
  const lesson = mod.lessons[lessonIdx];
  const vocab = mod.vocab.filter((v) => v.lesson === lessonIdx + 1);
  const steps: Step[] = [
    { kind: 'theory' },
    { kind: 'vocab' },
    ...lesson.checks.map((_, i) => ({ kind: 'check', index: i } as Step)),
    ...practice.map((_, i) => ({ kind: 'practice', index: i } as Step)),
    { kind: 'shadowing' },
    { kind: 'done' },
  ];
  const step = steps[stepIdx];
  const needsSolve = step.kind === 'check' || step.kind === 'practice';
  const canAdvance = !needsSolve || solved[stepIdx];

  const onSolved = (errors: number) => {
    const xp = Math.max(4, 10 - errors * 2);
    setSolved((s) => ({ ...s, [stepIdx]: true }));
    setXpEarned((x) => x + xp);
    addXp(xp);
  };

  const finish = () => {
    completeLesson(mod.id, lessonIdx);
    if (lessonIdx < 2) navigate(`/licao/${mod.id}/${lessonIdx + 2}`);
    else navigate(`/dialogo/${mod.id}`);
  };

  const shadow = lesson.examples[0];

  return (
    <div className="mx-auto flex min-h-screen max-w-2xl flex-col px-4 pb-36 pt-5">
      <div className="flex items-center gap-3">
        <Link to={`/trilha/${mod.section.toLowerCase()}`} aria-label={`Sair da lição e voltar à seção ${mod.section}`}
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-ink-400 transition hover:bg-ink-100 hover:text-ink-700 dark:hover:bg-ink-800">
          <X size={26} strokeWidth={3} />
        </Link>
        <div className="flex-1"><ProgressBar value={stepIdx} max={steps.length - 1} /></div>
        <span className="text-sm font-extrabold text-ink-400">{stepIdx + 1}/{steps.length}</span>
      </div>
      <p className="mt-5 text-xs font-black uppercase tracking-widest text-grape-600 dark:text-grape-300">Seção {mod.section} · Módulo {mod.number}</p>
      <h1 className="mt-1 font-display text-3xl font-black leading-tight sm:text-4xl">{lesson.title}</h1>
      <p className="mt-1 text-lg font-semibold text-ink-500 dark:text-ink-300">{lesson.focus}</p>

      <div className="mt-7 flex-1" key={stepIdx}>
        {step.kind === 'theory' && (
          <div className="pop space-y-4">
            {lesson.theory.map((p, i) => <p key={i} className="text-lg font-medium leading-relaxed">{p}</p>)}
            <div className="rounded-2xl border-2 border-honey-200 bg-honey-100 p-4 text-ink-800 dark:border-honey-500/30 dark:bg-honey-500/10 dark:text-ink-100">
              <p className="flex items-center gap-2 font-extrabold"><Lightbulb size={17} /> {lesson.tip.title}</p>
              <p className="mt-1 text-sm leading-relaxed">{lesson.tip.text}</p>
            </div>
            <div className="space-y-3 pt-2">
              <h2 className="font-display text-xl font-black">Exemplos</h2>
              {lesson.examples.map((ex, i) => (
                <div key={i} className="flex items-start gap-3 border-b-2 border-ink-200/70 py-4 dark:border-ink-800">
                  <AudioBtn text={ex.en} />
                  <div>
                    <p className="text-lg font-extrabold">{ex.en}</p>
                    <RevealTranslation pt={ex.pt} />
                    {ex.note && <p className="mt-1 text-xs text-ink-400">{ex.note}</p>}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {step.kind === 'vocab' && (
          <div className="pop">
            <h2 className="font-display text-2xl font-black">Palavras novas ({vocab.length})</h2>
            <p className="mt-1 text-sm text-ink-500 dark:text-ink-300">Toque no alto-falante, repita em voz alta e leia o exemplo. Elas voltam nos flashcards.</p>
            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              {vocab.map((v) => (
                <div key={v.en} className="rounded-2xl border-2 border-b-4 border-ink-200 p-4 dark:border-ink-700">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-lg font-extrabold">{v.en} <span className="text-sm font-semibold text-ink-400">{v.ipa}</span></p>
                      <p className="text-sm"><span className="font-extrabold text-grape-600 dark:text-grape-300">{v.pt}</span> · <span className="text-ink-400">{v.pos}</span></p>
                    </div>
                    <AudioBtn text={v.en} />
                  </div>
                  <p className="mt-2 text-sm font-medium">{v.exampleEn}</p>
                  <RevealTranslation pt={v.examplePt} />
                  {v.note && <p className="mt-1 text-xs text-ink-400">{v.note}</p>}
                </div>
              ))}
            </div>
          </div>
        )}

        {step.kind === 'check' && (
          <ChoiceExercise
            key={`check-${step.index}`}
            prompt={lesson.checks[step.index].prompt}
            audio={lesson.checks[step.index].audio}
            options={lesson.checks[step.index].options}
            answer={lesson.checks[step.index].options[lesson.checks[step.index].answer]}
            explanation={lesson.checks[step.index].explanation}
            onSolved={onSolved}
          />
        )}

        {step.kind === 'practice' && (
          <PracticeExercise key={`practice-${step.index}`} practice={practice[step.index]} onSolved={onSolved} />
        )}

        {step.kind === 'shadowing' && shadow && (
          <div className="pop text-center">
            <Mic className="mx-auto text-grape-500" size={40} />
            <h2 className="mt-3 font-display text-2xl font-black">Agora é sua voz</h2>
            <p className="mx-auto mt-2 max-w-md text-sm text-ink-500 dark:text-ink-300">
              Ouça a frase devagar e depois no ritmo normal. Repita em voz alta imitando o ritmo —
              e, se o navegador deixar, toque em “Falar e conferir” para receber um score da sua fala.
            </p>
            <p className="mt-6 text-2xl font-extrabold">{shadow.en}</p>
            <div className="mt-2 flex justify-center"><RevealTranslation pt={shadow.pt} /></div>
            <div className="mt-6 flex justify-center gap-3">
              <button type="button" className="btn-soft" onClick={() => speak(shadow.en, { voice: progress.settings.voice, slow: true })}>Ouvir devagar</button>
              <button type="button" className="btn-primary" onClick={() => speak(shadow.en, { voice: progress.settings.voice, rate: progress.settings.rate })}>Ouvir normal</button>
            </div>
            <SpeakPractice target={shadow.en} />
          </div>
        )}

        {step.kind === 'done' && (
          <div className="pop text-center">
            <PartyPopper className="mx-auto text-grape-500" size={52} />
            <h2 className="mt-3 font-display text-3xl font-black">Lição concluída!</h2>
            <p className="mt-2 text-ink-500 dark:text-ink-300">
              Você ganhou <strong>{xpEarned + 20} XP</strong> e desbloqueou {vocab.length} palavras nos flashcards.
            </p>
            <div className="mx-auto mt-5 max-w-sm rounded-2xl border-2 border-leaf-200 bg-leaf-50 p-4 text-left dark:border-leaf-800 dark:bg-leaf-800/20">
              <p className="text-sm font-extrabold">Neste módulo você aprende a:</p>
              <ul className="mt-2 list-disc space-y-1 pl-5 text-sm">
                {mod.canDo.map((c) => <li key={c}>{c}</li>)}
              </ul>
            </div>
          </div>
        )}
      </div>

      <div className="fixed inset-x-0 bottom-0 z-30 border-t-2 border-ink-200 bg-[#eef2ff]/95 backdrop-blur dark:border-ink-800 dark:bg-ink-950/95">
        <div className="mx-auto flex max-w-2xl items-center justify-between gap-3 px-4 py-4">
        <button type="button" className="btn-soft" disabled={stepIdx === 0} onClick={() => setStepIdx(stepIdx - 1)}>
          <ArrowLeft size={17} /> Voltar
        </button>
        {step.kind === 'done' ? (
          <button type="button" className="btn-primary" onClick={finish}>
            {lessonIdx < 2 ? 'Próxima lição' : 'Ir para o diálogo'} <ArrowRight size={17} />
          </button>
        ) : (
          <button type="button" className="btn-primary flex-1 px-10 py-4 text-base sm:flex-none" disabled={!canAdvance} onClick={() => setStepIdx(stepIdx + 1)}>
            Continuar <ArrowRight size={18} strokeWidth={3} />
          </button>
        )}
        </div>
      </div>
    </div>
  );
}
