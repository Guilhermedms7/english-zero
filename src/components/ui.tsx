import { useMemo, useState } from 'react';
import { Volume2, Turtle, Eye, EyeOff, Check, X, Lightbulb, Mic } from 'lucide-react';
import { speak, speakSequence } from '../services/speech';
import { listenOnce, recognitionSupported, type ListenResult } from '../services/recognition';
import { useProgress } from '../context/ProgressContext';
import { shuffle } from '../lib/core';
import type { Practice } from '../lib/exercises';
import { answerMatches } from '../lib/core';

export function AudioBtn({ text, sequence, slow = false, label }: { text?: string; sequence?: string[]; slow?: boolean; label?: string }) {
  const { progress } = useProgress();
  return (
    <button
      type="button"
      aria-label={label ?? `Ouvir: ${text ?? sequence?.join(' ')}`}
      onClick={(e) => {
        e.stopPropagation();
        const opts = { voice: progress.settings.voice, rate: progress.settings.rate, slow };
        if (sequence) speakSequence(sequence, opts);
        else if (text) speak(text, opts);
      }}
      className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-grape-600 hover:bg-grape-500 text-white shadow-[0_3px_0_0_#3730a3] transition  active:translate-y-0.5 active:shadow-none"
    >
      {slow ? <Turtle size={17} /> : <Volume2 size={17} />}
    </button>
  );
}

export function RevealTranslation({ pt }: { pt: string }) {
  const { progress } = useProgress();
  const [shown, setShown] = useState(progress.settings.showTranslation);
  if (shown) return <p className="text-sm text-ink-500 dark:text-ink-300">{pt}</p>;
  return (
    <button type="button" onClick={() => setShown(true)} className="inline-flex items-center gap-1 text-xs font-bold text-ink-400 hover:text-grape-600">
      <Eye size={14} /> ver tradução
    </button>
  );
}

interface ChoiceProps {
  prompt: string;
  audio?: string;
  audioSequence?: string[];
  options: string[];
  answer: string;
  explanation: string;
  onSolved: (errors: number) => void;
}

/** Múltipla escolha embaralhada; 1º erro dá dica sem entregar a resposta. */
export function ChoiceExercise({ prompt, audio, audioSequence, options, answer, explanation, onSolved }: ChoiceProps) {
  const shuffled = useMemo(() => shuffle(options), [options]);
  const [picked, setPicked] = useState<string[]>([]);
  const [solved, setSolved] = useState(false);
  const errors = picked.filter((p) => p !== answer).length;

  const choose = (opt: string) => {
    if (solved || picked.includes(opt)) return;
    const next = [...picked, opt];
    setPicked(next);
    if (opt === answer) {
      setSolved(true);
      onSolved(next.filter((p) => p !== answer).length);
    }
  };

  return (
    <div className="pop">
      <div className="flex items-start gap-3">
        <p className="flex-1 text-xl font-extrabold leading-snug">{prompt}</p>
        {audio && <span className="flex gap-2"><AudioBtn text={audio} /><AudioBtn text={audio} slow /></span>}
        {audioSequence && <span className="flex gap-2"><AudioBtn sequence={audioSequence} label="Ouvir a soletração" /><AudioBtn sequence={audioSequence} slow label="Ouvir a soletração devagar" /></span>}
      </div>
      <div className="mt-5 grid gap-3">
        {shuffled.map((opt) => {
          const isPicked = picked.includes(opt);
          const isRight = solved && opt === answer;
          const isWrong = isPicked && opt !== answer;
          return (
            <button
              key={opt}
              type="button"
              disabled={isPicked || solved}
              onClick={() => choose(opt)}
              className={`option ${isRight ? 'option-right' : isWrong ? 'option-wrong' : ''}`}
            >
              {opt}
              {isRight && <Check className="text-leaf-600" strokeWidth={3.5} />}
              {isWrong && <X className="text-coral-500" />}
            </button>
          );
        })}
      </div>
      {errors === 1 && !solved && (
        <p className="pop -mx-4 mt-6 flex items-center gap-3 bg-coral-100 px-5 py-5 text-base font-extrabold text-coral-700 dark:bg-coral-700/25 dark:text-coral-200 sm:rounded-3xl">
          <Lightbulb size={18} /> Quase! Pense de novo — a resposta certa continua aí. Errar custa um pouquinho de XP, mas faz parte.
        </p>
      )}
      {solved && (
        <p className="pop -mx-4 mt-6 flex items-start gap-3 bg-leaf-100 px-5 py-5 text-base font-extrabold text-leaf-800 dark:bg-leaf-800/40 dark:text-leaf-200 sm:rounded-3xl">
          <Check className="mt-0.5 shrink-0 text-leaf-600" strokeWidth={3.5} />
          <span>{errors === 0 ? 'Perfeito! ' : 'Isso! '}{explanation}</span>
        </p>
      )}
    </div>
  );
}

export function PracticeExercise({ practice, onSolved }: { practice: Practice; onSolved: (errors: number) => void }) {
  if (practice.kind === 'choice') {
    return <ChoiceExercise prompt={practice.prompt} audio={practice.audio} options={practice.options} answer={practice.answer} explanation={practice.explanation} onSolved={onSolved} />;
  }
  if (practice.kind === 'typing') return <TypingExercise practice={practice} onSolved={onSolved} />;
  return <BlocksExercise practice={practice} onSolved={onSolved} />;
}

function TypingExercise({ practice, onSolved }: { practice: Extract<Practice, { kind: 'typing' }>; onSolved: (e: number) => void }) {
  const [value, setValue] = useState('');
  const [errors, setErrors] = useState(0);
  const [showHint, setShowHint] = useState(false);
  const [solved, setSolved] = useState(false);
  const [revealed, setRevealed] = useState(false);

  const submit = () => {
    if (solved || !value.trim()) return;
    if (answerMatches(value, practice.accepted)) { setSolved(true); onSolved(errors); }
    else setErrors(errors + 1);
  };

  return (
    <div className="pop">
      <p className="text-xl font-extrabold leading-snug">{practice.prompt}</p>
      <div className="mt-5 flex gap-3">
        <input
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && submit()}
          disabled={solved}
          placeholder="Digite em inglês…"
          autoCapitalize="off" autoCorrect="off"
          className="min-w-0 flex-1 rounded-2xl border-2 border-b-4 border-ink-200 bg-ink-50 px-5 py-4 font-bold outline-none focus:border-grape-400 focus:bg-white dark:border-ink-700 dark:bg-ink-800 dark:focus:bg-ink-900"
        />
        <button type="button" onClick={submit} disabled={solved} className="btn-primary">Conferir</button>
      </div>
      {errors > 0 && !solved && (
        <div className="mt-4 flex flex-wrap items-center gap-3 text-sm">
          <span className="font-semibold text-coral-600">Ainda não. Tente de novo!</span>
          {!showHint && <button type="button" className="font-bold underline" onClick={() => setShowHint(true)}>ver dica</button>}
          {errors >= 2 && !revealed && (
            <button type="button" className="font-bold underline" onClick={() => { setRevealed(true); setSolved(true); onSolved(errors + 2); }}>
              revelar resposta
            </button>
          )}
        </div>
      )}
      {showHint && !solved && <p className="mt-3 rounded-2xl border border-honey-200 bg-honey-100 px-4 py-3 font-bold text-ink-800 dark:border-honey-500/30 dark:bg-honey-500/10 dark:text-ink-100">{practice.hint}</p>}
      {solved && (
        <p className="pop mt-4 flex items-center gap-3 rounded-2xl bg-leaf-100 px-4 py-3 font-bold text-leaf-800 dark:bg-leaf-800/40 dark:text-leaf-200">
          <span className="flex-1">{revealed ? `A resposta é “${practice.answerShown}”. ` : 'Isso! '}{practice.explanation}</span>
          <AudioBtn text={practice.answerShown} />
        </p>
      )}
    </div>
  );
}

function BlocksExercise({ practice, onSolved }: { practice: Extract<Practice, { kind: 'blocks' }>; onSolved: (e: number) => void }) {
  const [chosen, setChosen] = useState<number[]>([]);
  const [errors, setErrors] = useState(0);
  const [solved, setSolved] = useState(false);
  const blocks = useMemo(() => practice.blocks.map((word, i) => ({ word, i })), [practice.blocks]);
  const sentence = chosen.map((i) => blocks[i].word).join(' ');

  const check = () => {
    if (sentence === practice.answer.join(' ')) { setSolved(true); onSolved(errors); }
    else setErrors(errors + 1);
  };

  return (
    <div className="pop">
      <p className="text-xl font-extrabold leading-snug">{practice.prompt}</p>
      <div className="mt-5 flex min-h-16 flex-wrap items-center gap-2 rounded-2xl border-b-2 border-ink-200 p-3 dark:border-ink-700">
        {chosen.length === 0 && <span className="px-2 text-sm text-ink-400">Toque nas palavras na ordem certa…</span>}
        {chosen.map((bi, pos) => (
          <button key={pos} type="button" disabled={solved} onClick={() => setChosen(chosen.filter((_, p) => p !== pos))}
            className="rounded-xl border-2 border-b-4 border-ink-200 bg-white px-4 py-2 font-bold text-ink-800 dark:border-ink-700 dark:bg-ink-800 dark:text-ink-100">
            {blocks[bi].word}
          </button>
        ))}
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        {blocks.map((b) => (
          <button key={b.i} type="button" disabled={chosen.includes(b.i) || solved}
            onClick={() => setChosen([...chosen, b.i])}
            className="rounded-xl border-2 border-b-4 border-ink-200 bg-white px-4 py-2 font-bold text-ink-800 shadow-[0_2px_0_0_#dde5ef] transition hover:bg-ink-50 active:translate-y-0.5 disabled:opacity-30 dark:border-ink-700 dark:bg-ink-900 dark:text-ink-100 dark:shadow-none">
            {b.word}
          </button>
        ))}
      </div>
      {!solved && (
        <button type="button" onClick={check} disabled={chosen.length !== practice.answer.length} className="btn-primary mt-5">
          Conferir frase
        </button>
      )}
      {errors > 0 && !solved && <p className="mt-3 text-sm font-semibold text-coral-600">A ordem ainda não está certa. Toque numa palavra da frase para tirar e tente outra ordem.</p>}
      {solved && (
        <p className="pop mt-4 flex items-center gap-3 rounded-2xl bg-leaf-100 px-4 py-3 font-bold text-leaf-800 dark:bg-leaf-800/40 dark:text-leaf-200">
          <span className="flex-1">Perfeito! {practice.explanation}</span>
          <AudioBtn text={practice.audio} />
        </p>
      )}
    </div>
  );
}

export function ProgressBar({ value, max, barClass = 'bg-grape-500', trackClass = 'bg-ink-200 dark:bg-ink-800' }: { value: number; max: number; barClass?: string; trackClass?: string }) {
  const pct = max === 0 ? 0 : Math.min(100, Math.round((value / max) * 100));
  return (
    <div className={`h-4 overflow-hidden rounded-full ${trackClass}`} role="progressbar" aria-valuenow={pct}>
      <div className={`relative h-full rounded-full transition-all duration-500 ${barClass}`} style={{ width: `${pct}%` }}>
        <span className="absolute inset-x-2 top-1 h-1.5 rounded-full bg-white/35" aria-hidden />
      </div>
    </div>
  );
}

export { EyeOff };

/**
 * Prática de fala com feedback: ouve o aluno (Web Speech API, en-US) e
 * mostra o que entendeu + score de similaridade com a frase-alvo.
 * Sem suporte no navegador, some graciosamente (o shadowing continua).
 */
export function SpeakPractice({ target, compact = false }: { target: string; compact?: boolean }) {
  const { recordSpeaking } = useProgress();
  const [state, setState] = useState<'idle' | 'listening' | 'done' | 'error'>('idle');
  const [result, setResult] = useState<ListenResult | null>(null);
  const [error, setError] = useState('');
  if (!recognitionSupported()) return null;

  const start = async () => {
    setState('listening'); setResult(null); setError('');
    try {
      const r = await listenOnce(target);
      setResult(r); setState('done'); recordSpeaking(r.score);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Algo deu errado. Tente de novo.');
      setState('error');
    }
  };

  const feedback = result === null ? '' : result.score >= 85
    ? 'Excelente! Soou muito perto do modelo.'
    : result.score >= 60
      ? 'Bom! Ouça o modelo de novo e tente fechar as palavrinhas que faltaram.'
      : 'Quase lá. Ouça devagar, repita junto com o modelo e tente outra vez.';

  return (
    <div className={compact ? 'mt-2' : 'mt-6'}>
      <button type="button" onClick={start} disabled={state === 'listening'}
        className={compact ? 'chip bg-grape-600 px-3 py-1.5 shadow-[0_3px_0_0_#312e81] text-xs text-white disabled:opacity-60' : 'btn-primary disabled:opacity-60'}>
        <Mic size={compact ? 13 : 17} /> {state === 'listening' ? 'Ouvindo… fale agora' : 'Falar e conferir'}
      </button>
      {state === 'done' && result && (
        <div className="pop mx-auto mt-4 max-w-md rounded-2xl bg-leaf-100 p-4 text-left text-sm text-ink-800 dark:bg-ink-800 dark:text-ink-100">
          <p className="font-extrabold">Score de fala: {result.score}/100</p>
          <p className="mt-1">O navegador entendeu: “{result.transcript}”</p>
          <p className="mt-1">{feedback}</p>
          <p className="mt-2 text-xs opacity-70">
            É uma comparação automática simples com a frase-modelo, não uma nota oficial de pronúncia.
          </p>
        </div>
      )}
      {state === 'error' && <p className="mx-auto mt-3 max-w-md text-sm font-semibold text-coral-600">{error}</p>}
    </div>
  );
}
