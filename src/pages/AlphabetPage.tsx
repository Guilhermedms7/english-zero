import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, SpellCheck } from 'lucide-react';
import { ALPHABET } from '../data/alphabet';
import { AudioBtn, ChoiceExercise } from '../components/ui';
import { preloadAudio, speak, speakSequence, stopSpeaking } from '../services/speech';
import { useProgress } from '../context/ProgressContext';
import { shuffle } from '../lib/core';

const SPELL_WORDS = [
  { word: 'ANA', pt: 'nome da nossa personagem' },
  { word: 'HOTEL', pt: 'hotel' },
  { word: 'BRAZIL', pt: 'Brasil' },
  { word: 'WATER', pt: 'água' },
  { word: 'HAPPY', pt: 'feliz' },
  { word: 'FAMILY', pt: 'família' },
  { word: 'JULY', pt: 'julho' },
  { word: 'GYM', pt: 'academia' },
];

export default function AlphabetPage() {
  const { progress, addXp } = useProgress();
  const [selected, setSelected] = useState(ALPHABET[0]);
  const [quizIdx, setQuizIdx] = useState(0);
  const [quizKey, setQuizKey] = useState(0);

  useEffect(() => stopSpeaking, []);

  // Pré-carrega as 26 letras em segundo plano (são MP3 de 5–8 KB): sem
  // isso, o primeiro clique em cada shard do manifesto espera o
  // download antes de sair som. A palavra de exemplo da letra
  // selecionada entra junto, uma de cada vez.
  useEffect(() => {
    const letters = ALPHABET.map((l) => l.letter);
    const w = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    if (w.requestIdleCallback) {
      const id = w.requestIdleCallback(() => preloadAudio(letters), { timeout: 1500 });
      return () => w.cancelIdleCallback?.(id);
    }
    const id = window.setTimeout(() => preloadAudio(letters), 300);
    return () => window.clearTimeout(id);
  }, []);
  useEffect(() => { preloadAudio([selected.example]); }, [selected]);

  const sayLetter = (letter: string) =>
    speak(letter, { voice: progress.settings.voice, rate: 0.85 });

  const quiz = useMemo(() => {
    const item = SPELL_WORDS[quizIdx % SPELL_WORDS.length];
    const wrong = shuffle(SPELL_WORDS.filter((w) => w.word !== item.word)).slice(0, 2).map((w) => w.word);
    return { item, options: shuffle([item.word, ...wrong]) };
  }, [quizIdx, quizKey]);

  return (
    <div className="mx-auto max-w-5xl px-4 pb-24 pt-6">
      <Link to="/" className="inline-flex items-center gap-1 text-sm font-bold text-ink-500 hover:text-grape-600">
        <ArrowLeft size={16} /> Trilha
      </Link>
      <h1 className="mt-3 font-display text-4xl font-black">O alfabeto em inglês</h1>
      <p className="mt-2 max-w-2xl text-ink-500 dark:text-ink-300">
        Toque numa letra para ouvir o <strong>nome</strong> dela: A é “êi”, E é “í”, H é “êitch”, W é “dâbol-iú”.
        É assim que você soletra seu nome, e-mail e endereço em inglês.
      </p>

      <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_340px]">
        <div className="grid grid-cols-4 gap-2 sm:grid-cols-6">
          {ALPHABET.map((l) => (
            <button
              key={l.letter}
              type="button"
              onClick={() => { setSelected(l); sayLetter(l.letter); }}
              className={`rounded-2xl border-2 py-4 text-center transition active:scale-95 ${
                selected.letter === l.letter
                  ? 'border-grape-500 bg-grape-100/60 dark:bg-grape-700/20'
                  : 'border-ink-100 bg-white hover:border-ink-900 dark:border-ink-700 dark:bg-ink-900'
              }`}
            >
              <span className="block font-display text-3xl font-extrabold">{l.letter}</span>
              <span className="text-xs font-bold text-ink-400">{l.approxPt}</span>
            </button>
          ))}
        </div>

        <aside className="card h-fit p-6 lg:sticky lg:top-24">
          <div className="flex items-center justify-between">
            <span className="font-display text-7xl font-extrabold">{selected.letter}<span className="text-4xl text-ink-300">{selected.letter.toLowerCase()}</span></span>
            <AudioBtn text={selected.letter} label={`Ouvir a letra ${selected.letter}`} />
          </div>
          <p className="mt-3 text-lg">Nome da letra: <strong>{selected.nameIpa}</strong> — soa como <strong>“{selected.approxPt}”</strong></p>
          <div className="mt-4 flex items-center gap-3 rounded-2xl bg-ink-50 p-4 dark:bg-ink-800">
            <AudioBtn text={selected.example} />
            <div>
              <p className="font-extrabold">{selected.letter} is for {selected.example}</p>
              <p className="text-sm text-ink-500 dark:text-ink-300">{selected.example} = {selected.examplePt}</p>
            </div>
          </div>
          {selected.note && <p className="mt-4 rounded-2xl border border-honey-200 bg-honey-100 p-4 text-sm font-medium text-ink-800 dark:border-honey-500/30 dark:bg-honey-500/10 dark:text-ink-100">{selected.note}</p>}
          <button
            type="button"
            className="btn-soft mt-5 w-full"
            onClick={() => speakSequence(ALPHABET.map((l) => l.letter), { voice: progress.settings.voice, rate: 0.9 })}
          >
            Ouvir o alfabeto inteiro
          </button>
        </aside>
      </div>

      <section className="card mt-10 p-6 sm:p-8">
        <h2 className="flex items-center gap-2 font-display text-2xl font-black"><SpellCheck className="text-grape-500" /> Treino de soletração</h2>
        <p className="mt-1 text-sm text-ink-500 dark:text-ink-300">Ouça as letras e descubra a palavra — como soletrar um nome ao telefone.</p>
        <div className="mt-5">
          <ChoiceExercise
            key={`${quizIdx}-${quizKey}`}
            prompt={`Qual palavra foi soletrada? (${quiz.item.pt})`}
            audioSequence={quiz.item.word.split('')}
            options={quiz.options}
            answer={quiz.item.word}
            explanation={`${quiz.item.word.split('').join('-')} = ${quiz.item.word.toLowerCase()} (${quiz.item.pt}).`}
            onSolved={(errors) => addXp(Math.max(4, 10 - errors * 2))}
          />
        </div>
        <button type="button" className="btn-soft mt-5" onClick={() => { stopSpeaking(); setQuizIdx(quizIdx + 1); setQuizKey(quizKey + 1); }}>
          Próxima palavra
        </button>
      </section>
    </div>
  );
}
