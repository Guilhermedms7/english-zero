import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Compass, Lock, RotateCcw, XCircle } from 'lucide-react';
import {
  SECTION_ORDER, placementItems, scorePlacement,
} from '../data/diagnostic';
import {
  MODULE_EXAM_ITEMS, MODULE_EXAM_PASS_PCT, SECTION_EXAM_ITEMS,
  SECTION_EXAM_PASS_PCT, buildExam,
  examDiagnosticSection, moduleExamSourceIds, sectionExamSourceIds,
  type ExamItem,
} from '../lib/exam';
import { loadModules } from '../data/content';
import { useProgress } from '../context/ProgressContext';
import { AudioBtn, ProgressBar } from '../components/ui';
import { sectionPath } from '../lib/trail';
import { answerMatches, todayISO } from '../lib/core';
import { metaById, moduleLabel } from '../data/curriculum';
import type { Section } from '../types';

/**
 * Diagnóstico inicial (/diagnostico), prova de desbloqueio de seção
 * (/desbloquear/:section) e teste de desbloqueio de módulo
 * (/desbloquear-modulo/:moduleId) — mesma infraestrutura de itens.
 *
 * Provas com rigor: itens sorteados de um banco grande (checks dos módulos
 * anteriores + banco diagnóstico + produção digitada), nota mínima de 75%
 * no módulo (20 questões, máx. 5 erros) e 75% na seção (20 questões,
 * máx. 5 erros), sem feedback durante a prova. Reprovar não pune: mostra o que revisar e
 * refazer sorteia itens novos. Nada apaga progresso nem marca lições como
 * concluídas.
 */
export default function DiagnosticPage() {
  const { section: raw, moduleId } = useParams();
  const unlockTarget = raw?.toUpperCase() as Section | undefined;
  const targetModule = moduleId ? metaById(moduleId) : undefined;
  const isModuleUnlock = !!targetModule;
  const isSectionUnlock = !isModuleUnlock
    && !!unlockTarget && SECTION_ORDER.includes(unlockTarget) && unlockTarget !== 'A1';
  const isUnlock = isModuleUnlock || isSectionUnlock;

  const { progress, applyPlacement, unlockSection, unlockModule } = useProgress();
  const navigate = useNavigate();
  const [started, setStarted] = useState(!isUnlock);
  const [items, setItems] = useState<ExamItem[] | null>(isUnlock ? null : null);
  const [answers, setAnswers] = useState<Record<string, number | string>>({});
  const [typed, setTyped] = useState('');
  const [idx, setIdx] = useState(0);
  const [finished, setFinished] = useState(false);
  const [applied, setApplied] = useState(false);
  const [attempt, setAttempt] = useState(0);

  const totalItems = isModuleUnlock ? MODULE_EXAM_ITEMS : SECTION_EXAM_ITEMS;
  const passPct = isModuleUnlock ? MODULE_EXAM_PASS_PCT : SECTION_EXAM_PASS_PCT;

  useEffect(() => {
    if (!isUnlock) return;
    let alive = true;
    setItems(null);
    const sourceIds = isModuleUnlock
      ? moduleExamSourceIds(targetModule!.id)
      : sectionExamSourceIds(unlockTarget!);
    const diagSection = examDiagnosticSection(
      isModuleUnlock ? targetModule!.section : unlockTarget!,
      isModuleUnlock ? targetModule!.id : undefined,
    );
    loadModules(sourceIds).then((mods) => {
      if (alive) setItems(buildExam(mods, diagSection, totalItems));
    });
    return () => { alive = false; };
    // attempt entra para refazer sortear itens novos
  }, [isUnlock, isModuleUnlock, targetModule, unlockTarget, totalItems, attempt]);

  const placement = useMemo(() => {
    const numeric = Object.fromEntries(
      Object.entries(answers).filter(([, v]) => typeof v === 'number'),
    ) as Record<string, number>;
    return scorePlacement(numeric);
  }, [answers]);

  const diagItems = useMemo(() => placementItems(), []);
  const activeItems: ExamItem[] = isUnlock
    ? (items ?? [])
    : diagItems.map((i) => ({
      id: i.id, skill: i.skill, prompt: i.prompt, options: i.options,
      answer: i.answer, explanation: i.explanation, audio: i.audio, review: i.review,
    }));

  const item = activeItems[idx];
  const isCorrect = (i: ExamItem) => i.accepted
    ? typeof answers[i.id] === 'string' && answerMatches(answers[i.id] as string, i.accepted)
    : answers[i.id] === i.answer;
  const correct = activeItems.filter(isCorrect).length;
  const pct = activeItems.length ? Math.round((correct / activeItems.length) * 100) : 0;
  const passed = pct >= passPct;
  const hasProgress = progress.completedLessons.length > 0 || progress.xp > 0;
  const maxErrors = activeItems.length - Math.ceil((passPct / 100) * activeItems.length);

  const answer = (value: number | string) => {
    if (!item) return;
    setAnswers((a) => ({ ...a, [item.id]: value }));
    setTyped('');
    if (idx + 1 < activeItems.length) setIdx(idx + 1);
    else setFinished(true);
  };

  const restart = () => {
    setAnswers({}); setTyped(''); setIdx(0); setFinished(false); setApplied(false);
    setAttempt((n) => n + 1);
  };

  const title = isModuleUnlock
    ? `Teste para desbloquear o ${moduleLabel(targetModule!)}`
    : isSectionUnlock ? `Prova para desbloquear o ${unlockTarget}` : 'Diagnóstico inicial';

  return (
    <div className="mx-auto max-w-3xl px-4 pb-24 pt-6">
      <Link to="/" className="inline-flex items-center gap-1 text-sm font-bold text-ink-500 hover:text-coral-500">
        <ArrowLeft size={16} /> Trilha
      </Link>
      <h1 className="mt-3 flex items-center gap-3 font-display text-4xl font-extrabold">
        {isUnlock ? <Lock className="text-coral-500" /> : <Compass className="text-coral-500" />}
        {title}
      </h1>

      {isUnlock && !started && (
        <div className="card mt-8 p-6 sm:p-8">
          <h2 className="font-display text-2xl font-bold">Como funciona esta prova</h2>
          <ul className="mt-4 list-disc space-y-2 pl-5 leading-relaxed">
            <li><strong>{totalItems} questões</strong> sorteadas de um banco maior — refazer sorteia itens novos, então decorar respostas não adianta.</li>
            <li>Cobre <strong>gramática, vocabulário, escuta e produção digitada</strong> (escrever em inglês) {isModuleUnlock
              ? 'dos módulos anteriores necessários para este módulo'
              : `da seção anterior inteira (${SECTION_ORDER[SECTION_ORDER.indexOf(unlockTarget!) - 1]})`}.</li>
            <li>Nota mínima de <strong>{passPct}%</strong> (no máximo {totalItems - Math.ceil((passPct / 100) * totalItems)} erros). É para provar que você sabe o conteúdo anterior, não uma formalidade.</li>
            <li><strong>Sem feedback durante a prova</strong> — a correção, com exatamente o que revisar, aparece só no fim.</li>
            <li>Reprovar não pune: seu progresso fica intacto e você pode refazer quando quiser. Passar libera {isModuleUnlock ? 'só este módulo' : `as lições do ${unlockTarget}`}, sem marcar nada como concluído.</li>
          </ul>
          <button type="button" className="btn-primary mt-6" disabled={!items}
            onClick={() => setStarted(true)}>
            {items ? 'Começar a prova' : 'Preparando as questões…'}
          </button>
        </div>
      )}

      {!isUnlock && (
        <p className="mt-2 text-ink-500 dark:text-ink-300">
          {activeItems.length} questões rápidas do A1 ao B2 (gramática, vocabulário e escuta) para sugerir
          onde começar. É uma estimativa de ponto de partida, não um certificado de nível.
        </p>
      )}

      {started && !finished && item && (
        <div className="card mt-8 p-6 sm:p-8">
          <div className="flex items-center justify-between text-sm font-bold text-ink-400">
            <span>Questão {idx + 1} de {activeItems.length} · {item.skill}</span>
            <span>{Object.keys(answers).length} respondidas</span>
          </div>
          <div className="mt-3"><ProgressBar value={idx} max={activeItems.length} /></div>
          <div className="mt-6 flex items-start gap-3">
            <p className="flex-1 text-lg font-bold">{item.prompt}</p>
            {item.audio && <span className="flex gap-2"><AudioBtn text={item.audio} /><AudioBtn text={item.audio} slow /></span>}
          </div>
          {item.options && (
            <div className="mt-5 grid gap-3">
              {item.options.map((opt, i) => (
                <button key={opt} type="button" onClick={() => answer(i)}
                  className="rounded-2xl border-2 border-ink-100 bg-white px-5 py-4 text-left font-semibold transition hover:border-ink-900 dark:border-ink-700 dark:bg-ink-900 dark:hover:border-ink-100">
                  {opt}
                </button>
              ))}
            </div>
          )}
          {item.accepted && (
            <form className="mt-5 flex gap-3" onSubmit={(e) => { e.preventDefault(); if (typed.trim()) answer(typed.trim()); }}>
              <input
                value={typed}
                onChange={(e) => setTyped(e.target.value)}
                placeholder="Digite em inglês…"
                autoCapitalize="off" autoCorrect="off" autoFocus
                aria-label="Sua resposta em inglês"
                className="min-w-0 flex-1 rounded-2xl border-2 border-ink-200 bg-white px-5 py-4 font-semibold outline-none focus:border-ink-900 dark:border-ink-700 dark:bg-ink-900"
              />
              <button type="submit" className="btn-primary" disabled={!typed.trim()}>Responder</button>
            </form>
          )}
          <p className="mt-4 text-xs text-ink-400">
            {isUnlock
              ? 'Sem feedback até o fim — responda com o que você sabe de verdade.'
              : 'Sem chute punido: errar aqui só ajuda a indicar o ponto certo de partida.'}
          </p>
        </div>
      )}

      {finished && !isUnlock && (
        <div className="card pop mt-8 p-6 sm:p-8">
          <h2 className="font-display text-3xl font-extrabold">
            Você acertou {placement.score} de {placement.total}
          </h2>
          <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {SECTION_ORDER.map((s) => (
              <div key={s} className="rounded-2xl bg-ink-50 p-4 text-center dark:bg-ink-800">
                <p className="text-xs font-extrabold uppercase tracking-wider text-coral-500">{s}</p>
                <p className="mt-1 text-2xl font-extrabold">{placement.perSection[s].correct}/{placement.perSection[s].total}</p>
              </div>
            ))}
          </div>
          <p className="mt-5 leading-relaxed">
            Nossa sugestão: começar na <strong>Seção {placement.section}</strong>, pelo módulo indicado.
            {hasProgress && ' Seu progresso atual continua salvo — aplicar a sugestão só libera o caminho até lá, sem apagar nada e sem marcar lições como feitas.'}
            {' '}Se preferir, comece do zero: a base nunca atrapalha.
          </p>
          {applied ? (
            <div className="mt-6 flex flex-wrap gap-3">
              <Link to={sectionPath(placement.section)} className="btn-primary">Ir para a Seção {placement.section}</Link>
              <Link to="/" className="btn-soft">Voltar à trilha</Link>
            </div>
          ) : (
            <div className="mt-6 flex flex-wrap gap-3">
              <button type="button" className="btn-primary"
                onClick={() => {
                  if (hasProgress && !window.confirm('Aplicar a sugestão? Seu progresso atual é mantido; só liberamos o caminho até o ponto sugerido.')) return;
                  applyPlacement({ ...placement, date: todayISO() });
                  setApplied(true);
                }}>
                Começar da Seção {placement.section}
              </button>
              <button type="button" className="btn-soft" onClick={() => navigate('/')}>Começar do zero</button>
              <button type="button" className="btn-soft" onClick={restart}><RotateCcw size={16} /> Refazer</button>
            </div>
          )}
        </div>
      )}

      {finished && isUnlock && (
        <div className="card pop mt-8 p-6 sm:p-8">
          <h2 className="flex items-center gap-3 font-display text-3xl font-extrabold">
            {passed
              ? <><CheckCircle2 className="text-mint-600" /> Você passou: {correct}/{activeItems.length} ({pct}%)</>
              : <><XCircle className="text-coral-500" /> Ainda não: {correct}/{activeItems.length} ({pct}%)</>}
          </h2>
          <p className="mt-3 leading-relaxed">
            {passed
              ? isModuleUnlock
                ? `O ${moduleLabel(targetModule!)} está liberado. Os módulos anteriores continuam como estavam — nada foi marcado como concluído.`
                : `A Seção ${unlockTarget} está liberada. Os módulos anteriores continuam abertos para revisar quando quiser — eles não foram marcados como concluídos.`
              : `A nota mínima é ${passPct}% (máximo de ${maxErrors} erros). Veja abaixo exatamente o que revisar e tente de novo quando quiser — a próxima tentativa sorteia questões novas, sem punição.`}
          </p>
          <div className="mt-6 space-y-3">
            {activeItems.map((i) => {
              const right = isCorrect(i);
              return (
                <div key={i.id} className={`rounded-2xl border-2 p-4 ${right ? 'border-mint-300' : 'border-coral-200'}`}>
                  <p className="font-bold">{right ? '✓' : '✗'} {i.prompt}</p>
                  {!right && i.accepted && (
                    <p className="mt-1 text-sm">Você escreveu: “{String(answers[i.id] ?? '')}”</p>
                  )}
                  <p className="mt-1 text-sm text-ink-500 dark:text-ink-300">{i.explanation}</p>
                  {!right && <p className="mt-1 text-sm font-semibold text-coral-600">Revisar: {i.review}</p>}
                </div>
              );
            })}
          </div>
          <div className="mt-6 flex flex-wrap gap-3">
            {passed && !applied && (
              <button type="button" className="btn-primary"
                onClick={() => {
                  if (isModuleUnlock) unlockModule(targetModule!.id);
                  else unlockSection(unlockTarget!);
                  setApplied(true);
                }}>
                {isModuleUnlock ? `Desbloquear o ${moduleLabel(targetModule!)}` : `Desbloquear a Seção ${unlockTarget}`}
              </button>
            )}
            {passed && applied && (
              <Link to={sectionPath(isModuleUnlock ? targetModule!.section : unlockTarget!)} className="btn-primary">
                Abrir a Seção {isModuleUnlock ? targetModule!.section : unlockTarget}
              </Link>
            )}
            {!passed && (
              <>
                <Link to={sectionPath(isModuleUnlock ? targetModule!.section : SECTION_ORDER[SECTION_ORDER.indexOf(unlockTarget!) - 1])} className="btn-primary">
                  {isModuleUnlock ? 'Revisar os módulos anteriores' : 'Revisar a seção anterior'}
                </Link>
                <button type="button" className="btn-soft" onClick={restart}><RotateCcw size={16} /> Refazer com questões novas</button>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
