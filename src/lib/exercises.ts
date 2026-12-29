import type { CourseModule, VocabItem } from '../types';
import { seeded, shuffle } from './core';

export type Practice =
  | { kind: 'choice'; prompt: string; audio?: string; options: string[]; answer: string; explanation: string }
  | { kind: 'typing'; prompt: string; accepted: string[]; answerShown: string; hint: string; explanation: string }
  | { kind: 'blocks'; prompt: string; blocks: string[]; answer: string[]; audio: string; explanation: string };

function distractors(pool: VocabItem[], item: VocabItem, field: 'en' | 'pt', rng: () => number): string[] {
  const samePos = pool.filter((v) => v.en !== item.en && v.pos === item.pos && v[field] !== item[field]);
  const rest = pool.filter((v) => v.en !== item.en && v[field] !== item[field]);
  const picks: string[] = [];
  for (const v of shuffle([...samePos, ...shuffle(rest, rng)], rng)) {
    if (!picks.includes(v[field])) picks.push(v[field]);
    if (picks.length === 2) break;
  }
  return picks;
}

/**
 * Prática gerada da lição: só usa vocabulário já ensinado (módulos anteriores +
 * lições até a atual), distratores da mesma classe quando possível.
 */
export function lessonPractice(
  mod: CourseModule,
  lessonIdx: number,
  taughtBefore: VocabItem[],
): Practice[] {
  const rng = seeded(`${mod.id}-l${lessonIdx + 1}`);
  const lessonVocab = mod.vocab.filter((v) => v.lesson === lessonIdx + 1);
  const pool = [...taughtBefore, ...mod.vocab.filter((v) => v.lesson <= lessonIdx + 1)];
  const items = shuffle(lessonVocab, rng);
  const out: Practice[] = [];
  if (items.length === 0) return out;
  const pick = (i: number) => items[i % items.length];

  // 1) EN -> PT
  const a = pick(0);
  out.push({
    kind: 'choice',
    prompt: `O que significa “${a.en}”?`,
    audio: a.en,
    options: shuffle([a.pt, ...distractors(pool, a, 'pt', rng)], rng),
    answer: a.pt,
    explanation: `“${a.en}” ${a.ipa} significa “${a.pt}”. Exemplo: ${a.exampleEn} (${a.examplePt})`,
  });
  // 2) Escuta -> EN
  const b = pick(1);
  out.push({
    kind: 'choice',
    prompt: 'Ouça e escolha o que você ouviu.',
    audio: b.en,
    options: shuffle([b.en, ...distractors(pool, b, 'en', rng)], rng),
    answer: b.en,
    explanation: `Você ouviu “${b.en}” ${b.ipa} — ${b.pt}.`,
  });
  // 3) PT -> EN (escolha)
  const c = pick(2);
  out.push({
    kind: 'choice',
    prompt: `Como se diz “${c.pt}” em inglês?`,
    options: shuffle([c.en, ...distractors(pool, c, 'en', rng)], rng),
    answer: c.en,
    explanation: `“${c.pt}” é “${c.en}” ${c.ipa}. Exemplo: ${c.exampleEn}`,
  });
  // 4) Digitação (produção)
  const d = pick(3);
  out.push({
    kind: 'typing',
    prompt: `Digite em inglês: “${d.pt}”`,
    accepted: [d.en],
    answerShown: d.en,
    hint: `Começa com “${d.en[0]}” e tem ${d.en.replace(/ /g, '').length} letras${d.en.includes(' ') ? ' (é uma expressão de mais de uma palavra)' : ''}.`,
    explanation: `“${d.pt}” é “${d.en}” ${d.ipa}. Exemplo: ${d.exampleEn} (${d.examplePt})`,
  });
  // 5) Lacuna no exemplo
  const e = items.find((v) => new RegExp(`\\b${escapeReg(v.en)}\\b`, 'i').test(v.exampleEn)) ?? pick(4);
  const blanked = e.exampleEn.replace(new RegExp(`\\b${escapeReg(e.en)}\\b`, 'i'), '_____');
  if (blanked !== e.exampleEn) {
    out.push({
      kind: 'choice',
      prompt: `Complete: ${blanked}`,
      options: shuffle([e.en, ...distractors(pool, e, 'en', rng)], rng),
      answer: e.en,
      explanation: `${e.exampleEn} — ${e.examplePt}`,
    });
  }
  // 6) Montar frase com blocos (exemplo da lição, 3–8 palavras)
  const lesson = mod.lessons[lessonIdx];
  const sentences = lesson.examples
    .map((x) => x.en.replace(/[.!?]$/, ''))
    .filter((s) => { const w = s.split(/\s+/); return w.length >= 3 && w.length <= 8; });
  if (sentences.length) {
    const sentence = sentences[Math.floor(rng() * sentences.length)];
    const words = sentence.split(/\s+/);
    const example = lesson.examples.find((x) => x.en.startsWith(sentence));
    out.push({
      kind: 'blocks',
      prompt: `Monte a frase: “${example?.pt ?? ''}”`,
      blocks: shuffle(words, rng),
      answer: words,
      audio: example?.en ?? sentence,
      explanation: `${sentence}. — ${example?.pt ?? ''}`,
    });
  }
  return out;
}

function escapeReg(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
