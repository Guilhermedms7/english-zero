import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Layers, PartyPopper, RotateCcw } from 'lucide-react';
import { MODULE_META, lessonKey } from '../data/curriculum';
import { useAllVocab } from '../lib/useContent';
import { useProgress } from '../context/ProgressContext';
import { buildQueue, isMastered, isNew, todayISO } from '../lib/core';
import { AudioBtn, ProgressBar } from '../components/ui';
import type { ReviewGrade } from '../types';

type Mode = 'mixed' | 'en-pt' | 'pt-en' | 'listen';

export default function FlashcardsPage() {
  const { progress, gradeCard } = useProgress();
  const [mode, setMode] = useState<Mode>('mixed');
  const [practiceAll, setPracticeAll] = useState(false);
  const [sessionKey, setSessionKey] = useState(0);
  const [pos, setPos] = useState(0);
  const [revealed, setRevealed] = useState(false);

  const allVocab = useAllVocab();
  const unlocked = useMemo(() => (allVocab ?? []).filter((v) => {
    const mod = MODULE_META.find((m) => m.id === v.moduleId);
    return mod && progress.completedLessons.includes(lessonKey(mod.id, v.lesson - 1));
  }), [allVocab, progress.completedLessons]);

  const queue = useMemo(() => buildQueue(
    unlocked.map((v) => v.id),
    progress.srs,
    {
      practiceAll,
      newLimit: progress.settings.newCardsPerDay,
      introducedToday: progress.newCardsDay === todayISO() ? progress.newCardsCount : 0,
    },
  ), [unlocked, practiceAll, sessionKey]); // eslint-disable-line react-hooks/exhaustive-deps

  const mastered = unlocked.filter((v) => isMastered(progress.srs[v.id])).length;
  const card = allVocab?.find((v) => v.id === queue[pos]);
  const direction: Exclude<Mode, 'mixed'> = mode === 'mixed'
    ? (['en-pt', 'pt-en', 'listen'] as const)[pos % 3]
    : mode;

  const grade = (g: ReviewGrade) => {
    if (!card) return;
    gradeCard(card.id, g, isNew(progress.srs[card.id]));
    setRevealed(false);
    setPos(pos + 1);
  };

  return (
    <div className="mx-auto max-w-3xl px-4 pb-24 pt-6">
      <Link to="/" className="inline-flex items-center gap-1 text-sm font-bold text-ink-500 hover:text-grape-600">
        <ArrowLeft size={16} /> Trilha
      </Link>
      <h1 className="mt-3 flex items-center gap-3 font-display text-4xl font-black"><Layers className="text-grape-500" /> Flashcards</h1>
      <p className="mt-2 text-ink-500 dark:text-ink-300">
        Repetição espaçada: o que você erra volta hoje; o que acerta espaça cada vez mais.
        Cartões novos por dia: até {progress.settings.newCardsPerDay} (ajustável nas configurações).
      </p>

      <div className="mt-6 flex flex-wrap gap-2">
        {([['mixed', 'Misto'], ['en-pt', 'Inglês → Português'], ['pt-en', 'Português → Inglês'], ['listen', 'Só escuta']] as [Mode, string][]).map(([m, label]) => (
          <button key={m} type="button" onClick={() => { setMode(m); setRevealed(false); }}
            className={`chip px-4 py-2 text-sm ${mode === m ? 'bg-ink-900 text-white dark:bg-ink-100 dark:text-ink-900' : 'bg-ink-100 dark:bg-ink-800'}`}>
            {label}
          </button>
        ))}
        <button type="button" onClick={() => { setPracticeAll(!practiceAll); setPos(0); setSessionKey(sessionKey + 1); }}
          className={`chip px-4 py-2 text-sm ${practiceAll ? 'bg-grape-600 hover:bg-grape-500 text-white shadow-[0_3px_0_0_#312e81]' : 'bg-ink-100 dark:bg-ink-800'}`}>
          Praticar tudo ({unlocked.length})
        </button>
      </div>

      <div className="mt-5 flex items-center gap-3 text-sm font-bold text-ink-500">
        <span>{unlocked.length} palavras desbloqueadas · {mastered} dominadas</span>
      </div>
      <div className="mt-2"><ProgressBar value={mastered} max={Math.max(1, unlocked.length)} /></div>

      {unlocked.length === 0 ? (
        <div className="card mt-8 p-8 text-center">
          <p className="font-bold">Nenhuma palavra desbloqueada ainda.</p>
          <p className="mt-1 text-sm text-ink-500">Conclua a primeira lição e os cartões aparecem aqui.</p>
          <Link to="/licao/m01/1" className="btn-primary mt-5">Começar a lição 1</Link>
        </div>
      ) : !card ? (
        <div className="card pop mt-8 p-8 text-center">
          <PartyPopper className="mx-auto text-grape-500" size={44} />
          <h2 className="mt-3 font-display text-3xl font-extrabold">Revisão do dia completa!</h2>
          <p className="mt-2 text-ink-500 dark:text-ink-300">
            {pos > 0 ? `Você revisou ${pos} ${pos === 1 ? 'cartão' : 'cartões'}. ` : ''}
            Volte amanhã para os próximos vencimentos — ou pratique tudo agora.
          </p>
          <button type="button" className="btn-soft mt-6" onClick={() => { setPracticeAll(true); setPos(0); setSessionKey(sessionKey + 1); }}>
            <RotateCcw size={16} /> Praticar tudo mesmo assim
          </button>
        </div>
      ) : (
        <div className="card pop mt-8 p-8 text-center" key={card.id + pos}>
          <p className="text-xs font-extrabold uppercase tracking-wider text-ink-400">
            Cartão {pos + 1} de {queue.length} · {isNew(progress.srs[card.id]) ? 'novo' : 'revisão'} · {card.section}
          </p>
          {direction === 'listen' && !revealed ? (
            <div className="py-10">
              <p className="mb-4 font-bold">Ouça e tente lembrar o significado e a escrita.</p>
              <div className="flex justify-center gap-3"><AudioBtn text={card.en} /><AudioBtn text={card.en} slow /></div>
            </div>
          ) : direction === 'pt-en' && !revealed ? (
            <p className="py-10 font-display text-4xl font-black">{card.pt}</p>
          ) : (
            <div className="py-6">
              <p className="font-display text-5xl font-extrabold">{card.en}</p>
              <p className="mt-2 text-ink-400">{card.ipa} · {card.pos}</p>
              <div className="mt-4 flex justify-center gap-3"><AudioBtn text={card.en} /><AudioBtn text={card.en} slow /></div>
            </div>
          )}

          {!revealed ? (
            <button type="button" className="btn-primary w-full" onClick={() => setRevealed(true)}>Mostrar resposta</button>
          ) : (
            <div className="pop">
              <div className="rounded-2xl bg-ink-50 p-5 text-left dark:bg-ink-800">
                <p className="text-lg"><strong>{card.en}</strong> {card.ipa} — <strong className="text-grape-600 dark:text-grape-300">{card.pt}</strong></p>
                <p className="mt-2 font-medium">{card.exampleEn}</p>
                <p className="text-sm text-ink-500 dark:text-ink-300">{card.examplePt}</p>
                {card.note && <p className="mt-1 text-xs text-ink-400">{card.note}</p>}
              </div>
              <div className="mt-5 grid grid-cols-4 gap-2">
                {([['again', 'Errei', 'bg-coral-500 text-white'], ['hard', 'Difícil', 'bg-honey-300 text-ink-900'], ['good', 'Bom', 'bg-mint-500 text-white'], ['easy', 'Fácil', 'bg-ink-900 text-white dark:bg-ink-100 dark:text-ink-900']] as [ReviewGrade, string, string][]).map(([g, label, cls]) => (
                  <button key={g} type="button" onClick={() => grade(g)} className={`btn ${cls} px-2`}>{label}</button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
