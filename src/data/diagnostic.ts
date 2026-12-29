import type { Section } from '../types';

/**
 * Banco de itens compartilhado pelo diagnóstico inicial (5 itens por seção,
 * os primeiros de cada nível) e pelas provas de desbloqueio de seção
 * (10 itens do nível anterior, nota mínima de 80%).
 * Estimativa honesta: mede reconhecimento de gramática/vocabulário/escuta,
 * não é certificado nem substitui o curso.
 */
export interface DiagnosticItem {
  id: string;
  section: Section;
  skill: 'gramática' | 'vocabulário' | 'escuta';
  prompt: string;
  options: string[];
  answer: number;
  explanation: string;
  audio?: string;
  /** o que revisar se errar (mostrado ao reprovar na prova de desbloqueio) */
  review: string;
}

export const DIAGNOSTIC_ITEMS: DiagnosticItem[] = [
  // ---------- A1 ----------
  { id: 'd-a1-1', section: 'A1', skill: 'gramática', prompt: 'Complete: "She ___ from Brazil."', options: ['is', 'are', 'am'], answer: 0, explanation: 'Com he/she/it usamos "is".', review: 'verbo be (am/is/are) — Módulo 1' },
  { id: 'd-a1-2', section: 'A1', skill: 'gramática', prompt: 'Complete: "He ___ up at six every day."', options: ['get', 'gets', 'getting'], answer: 1, explanation: 'Present simple com he/she/it ganha -s: gets.', review: 'present simple com he/she/it — Módulo 6' },
  { id: 'd-a1-3', section: 'A1', skill: 'gramática', prompt: 'Qual frase está no passado?', options: ['We go to the park yesterday.', 'We went to the park yesterday.', 'We goes to the park yesterday.'], answer: 1, explanation: 'Passado de go é went.', review: 'passado irregular — Módulo 17' },
  { id: 'd-a1-4', section: 'A1', skill: 'vocabulário', prompt: 'O que significa "cheap"?', options: ['caro', 'barato', 'rápido'], answer: 1, explanation: 'Cheap = barato; o oposto é expensive.', review: 'compras e preços — Módulo 8' },
  { id: 'd-a1-5', section: 'A1', skill: 'escuta', prompt: 'Ouça e escolha o significado.', audio: 'She gets up at six and drinks coffee.', options: ['Ela acorda às seis e toma café.', 'Ela dorme às seis e toma chá.', 'Ela acorda às dez e toma café.'], answer: 0, explanation: 'Get up = levantar/acordar; six = seis.', review: 'rotina e horas — Módulo 5' },
  { id: 'd-a1-6', section: 'A1', skill: 'gramática', prompt: 'Complete: "There ___ two books on the table."', options: ['is', 'are', 'am'], answer: 1, explanation: 'Plural (two books) pede there are.', review: 'there is/are — Módulo 4' },
  { id: 'd-a1-7', section: 'A1', skill: 'gramática', prompt: 'Complete: "São Paulo is ___ than Sorocaba."', options: ['big', 'bigger', 'biggest'], answer: 1, explanation: 'Comparativo com than: bigger than.', review: 'comparativos — Módulo 19' },
  { id: 'd-a1-8', section: 'A1', skill: 'vocabulário', prompt: 'Como se diz "ônibus" em inglês americano?', options: ['bus', 'train', 'subway car'], answer: 0, explanation: 'Bus = ônibus; train = trem.', review: 'transporte — Módulo 10' },
  { id: 'd-a1-9', section: 'A1', skill: 'gramática', prompt: 'Complete o plano: "Tomorrow we ___ visit Ana."', options: ['are going to', 'goes to', 'going'], answer: 0, explanation: 'Plano futuro: be going to + verbo.', review: 'going to — Módulo 18' },
  { id: 'd-a1-10', section: 'A1', skill: 'escuta', prompt: 'Ouça e escolha o que a pessoa quer.', audio: 'Excuse me, where is the bank?', options: ['Ela quer saber onde fica o banco.', 'Ela quer abrir uma conta.', 'Ela trabalha no banco.'], answer: 0, explanation: 'Where is…? pergunta o lugar.', review: 'cidade e direções — Módulo 9' },
  // ---------- A2 ----------
  { id: 'd-a2-1', section: 'A2', skill: 'gramática', prompt: 'Complete: "I have ___ sushi." (experiência de vida)', options: ['eat', 'ate', 'eaten'], answer: 2, explanation: 'Present perfect: have + particípio (eaten).', review: 'present perfect — Módulo 21' },
  { id: 'd-a2-2', section: 'A2', skill: 'gramática', prompt: 'Complete: "If it rains tomorrow, we ___ at home."', options: ['stay', 'will stay', 'stayed'], answer: 1, explanation: 'First conditional: if + presente, will + verbo.', review: 'first conditional — Módulo 35' },
  { id: 'd-a2-3', section: 'A2', skill: 'gramática', prompt: 'Qual frase significa "você não precisa"?', options: ["You mustn't.", "You don't have to.", "You shouldn't."], answer: 1, explanation: "Don't have to = não precisa; mustn't = proibido.", review: 'have to/must/should — Módulo 25' },
  { id: 'd-a2-4', section: 'A2', skill: 'vocabulário', prompt: 'O que significa "appointment"?', options: ['compromisso marcado', 'apartamento', 'desculpa'], answer: 0, explanation: 'Appointment = horário/compromisso marcado (não é apartment).', review: 'saúde e serviços — Módulos 30 e 37' },
  { id: 'd-a2-5', section: 'A2', skill: 'escuta', prompt: 'Ouça e escolha a ideia.', audio: 'I have lived here since 2020.', options: ['Moro aqui desde 2020.', 'Morei aqui em 2020 e saí.', 'Vou morar aqui em 2020.'], answer: 0, explanation: 'Present perfect + since = desde, ainda vale.', review: 'for/since — Módulo 22' },
  { id: 'd-a2-6', section: 'A2', skill: 'gramática', prompt: 'Complete: "At 8 p.m. yesterday, we ___ dinner."', options: ['cook', 'were cooking', 'cooks'], answer: 1, explanation: 'Ação em andamento no passado: past continuous.', review: 'past continuous — Módulo 23' },
  { id: 'd-a2-7', section: 'A2', skill: 'gramática', prompt: 'Complete: "How ___ money do you need?"', options: ['many', 'much', 'few'], answer: 1, explanation: 'Money é incontável: how much.', review: 'quantidades — Módulo 27' },
  { id: 'd-a2-8', section: 'A2', skill: 'vocabulário', prompt: 'O que significa "look for"?', options: ['procurar', 'olhar para', 'cuidar de'], answer: 0, explanation: 'Look for = procurar; look at = olhar para.', review: 'phrasal verbs — Módulos 29 e 37' },
  { id: 'd-a2-9', section: 'A2', skill: 'gramática', prompt: 'Pedido educado: "___ you help me, please?"', options: ['Could', 'Must', 'Shall I'], answer: 0, explanation: 'Could you…? é o pedido educado clássico.', review: 'pedidos educados — Módulo 26' },
  { id: 'd-a2-10', section: 'A2', skill: 'escuta', prompt: 'Ouça e escolha a ideia.', audio: 'The train leaves at nine, so we should hurry.', options: ['O trem sai às nove, então devemos nos apressar.', 'O trem chegou às nove.', 'Devemos pegar o trem das dez.'], answer: 0, explanation: 'Should = conselho; hurry = apressar-se.', review: 'viagem e conselhos — Módulos 25 e 29' },
  // ---------- B1 ----------
  { id: 'd-b1-1', section: 'B1', skill: 'gramática', prompt: 'Complete: "When I arrived, the movie ___ already started."', options: ['has', 'had', 'have'], answer: 1, explanation: 'Past perfect: had + particípio para o passado do passado.', review: 'past perfect — Módulo 42' },
  { id: 'd-b1-2', section: 'B1', skill: 'gramática', prompt: 'Complete: "If I ___ more time, I would travel more."', options: ['have', 'had', 'will have'], answer: 1, explanation: 'Second conditional: if + passado, would + verbo.', review: 'second conditional — Módulo 45' },
  { id: 'd-b1-3', section: 'B1', skill: 'gramática', prompt: 'Complete: "This bridge ___ in 1990."', options: ['built', 'was built', 'builds'], answer: 1, explanation: 'Passiva no passado: was + particípio.', review: 'passive voice — Módulo 44' },
  { id: 'd-b1-4', section: 'B1', skill: 'vocabulário', prompt: 'O que significa "avoid"?', options: ['evitar', 'permitir', 'exigir'], answer: 0, explanation: 'Avoid = evitar; allow = permitir; require = exigir.', review: 'verbos centrais B1 — Módulo 97' },
  { id: 'd-b1-5', section: 'B1', skill: 'escuta', prompt: 'Ouça e escolha a dedução certa.', audio: 'She must be tired. She worked all night.', options: ['Ela certamente está cansada.', 'Ela talvez esteja cansada.', 'Ela não pode estar cansada.'], answer: 0, explanation: 'Must be = dedução com certeza.', review: 'modals of deduction — Módulo 47' },
  { id: 'd-b1-6', section: 'B1', skill: 'gramática', prompt: 'Discurso indireto: Ana said, "I am busy." → Ana said she ___ busy.', options: ['is', 'was', 'will be'], answer: 1, explanation: 'Backshift: am → was no reported speech.', review: 'reported speech — Módulo 43' },
  { id: 'd-b1-7', section: 'B1', skill: 'gramática', prompt: 'Complete: "The woman ___ lives next door is a doctor."', options: ['which', 'who', 'whose'], answer: 1, explanation: 'Pessoa como sujeito: who.', review: 'relative clauses — Módulo 46' },
  { id: 'd-b1-8', section: 'B1', skill: 'vocabulário', prompt: 'O que significa "put off"?', options: ['adiar', 'desligar', 'vestir'], answer: 0, explanation: 'Put off = adiar; turn off = desligar.', review: 'phrasal verbs — Módulo 49' },
  { id: 'd-b1-9', section: 'B1', skill: 'gramática', prompt: 'Complete: "I ___ in Sorocaba when I was a child." (hábito antigo)', options: ['used to live', 'use to live', 'am used to live'], answer: 0, explanation: 'Used to + verbo = hábito do passado.', review: 'used to — Módulo 48' },
  { id: 'd-b1-10', section: 'B1', skill: 'escuta', prompt: 'Ouça e escolha a ideia.', audio: 'I have been studying English for two years.', options: ['Estudo inglês há dois anos e continuo.', 'Estudei inglês por dois anos e parei.', 'Vou estudar inglês por dois anos.'], answer: 0, explanation: 'Present perfect continuous + for = duração até agora.', review: 'present perfect continuous — Módulo 41' },
  // ---------- B2 ----------
  { id: 'd-b2-1', section: 'B2', skill: 'gramática', prompt: 'Complete: "If we had left earlier, we ___ the train."', options: ['would catch', 'would have caught', 'will catch'], answer: 1, explanation: 'Third conditional: if + had done, would have done.', review: 'third conditional — Módulo 61' },
  { id: 'd-b2-2', section: 'B2', skill: 'gramática', prompt: 'Complete: "I wish I ___ more free time."', options: ['have', 'had', 'will have'], answer: 1, explanation: 'Wish + passado para desejo sobre o presente.', review: 'wish/if only — Módulo 62' },
  { id: 'd-b2-3', section: 'B2', skill: 'gramática', prompt: 'Qual frase usa inversão corretamente?', options: ['Never I have seen this.', 'Never have I seen this.', 'Never seen have I this.'], answer: 1, explanation: 'Never + auxiliar + sujeito: Never have I seen…', review: 'inversion — Módulo 66' },
  { id: 'd-b2-4', section: 'B2', skill: 'vocabulário', prompt: 'O que significa "nevertheless"?', options: ['portanto', 'no entanto', 'além disso'], answer: 1, explanation: 'Nevertheless = no entanto (contraste formal).', review: 'conectores formais — Módulo 68' },
  { id: 'd-b2-5', section: 'B2', skill: 'escuta', prompt: 'Ouça e escolha a ideia.', audio: 'You should have told me earlier.', options: ['Você deveria ter me contado antes.', 'Você deve me contar agora.', 'Você provavelmente me contou.'], answer: 0, explanation: 'Should have + particípio = arrependimento/crítica sobre o passado.', review: 'modais perfeitos — Módulo 65' },
  { id: 'd-b2-6', section: 'B2', skill: 'gramática', prompt: 'Complete: "The report ___ to be published next week." (passiva de reporte)', options: ['is expected', 'expects', 'expecting'], answer: 0, explanation: 'Is expected to = espera-se que (passiva de reporte).', review: 'passiva de reporte — Módulo 75' },
  { id: 'd-b2-7', section: 'B2', skill: 'gramática', prompt: 'Complete a ênfase: "___ I need is a good night of sleep."', options: ['What', 'Which', 'That'], answer: 0, explanation: 'Cleft sentence: What I need is…', review: 'cleft sentences — Módulo 67' },
  { id: 'd-b2-8', section: 'B2', skill: 'vocabulário', prompt: 'O que significa "come up with" (uma ideia)?', options: ['inventar/propor', 'tolerar', 'desistir de'], answer: 0, explanation: 'Come up with an idea = ter/propor uma ideia.', review: 'phrasal verbs B2 — Módulo 70' },
  { id: 'd-b2-9', section: 'B2', skill: 'gramática', prompt: 'Complete: "He asked me where I ___."', options: ['live', 'lived', 'do live'], answer: 1, explanation: 'Pergunta indireta com backshift: lived.', review: 'reported speech avançado — Módulo 64' },
  { id: 'd-b2-10', section: 'B2', skill: 'escuta', prompt: 'Ouça e escolha a ideia.', audio: 'Despite the rain, the event was a success.', options: ['Apesar da chuva, o evento foi um sucesso.', 'Por causa da chuva, o evento foi cancelado.', 'A chuva fez o evento ser um sucesso.'], answer: 0, explanation: 'Despite = apesar de.', review: 'conectores e contraste — Módulo 68' },
];

export const SECTION_ORDER: Section[] = ['A1', 'A2', 'B1', 'B2'];

/** Itens do diagnóstico inicial: 5 por seção (20 no total). */
export const placementItems = (): DiagnosticItem[] =>
  SECTION_ORDER.flatMap((s) => DIAGNOSTIC_ITEMS.filter((i) => i.section === s).slice(0, 5));

export interface PlacementResult {
  section: Section;
  moduleId: string;
  score: number;
  total: number;
  perSection: Record<Section, { correct: number; total: number }>;
}

/**
 * Sugere onde começar: primeira seção sem domínio (menos de 4/5 no
 * diagnóstico). Domínio em tudo sugere revisar a reta final do B2.
 * É uma estimativa de ponto de partida, não um certificado de nível.
 */
export function scorePlacement(answers: Record<string, number>): PlacementResult {
  const items = placementItems();
  const perSection = Object.fromEntries(
    SECTION_ORDER.map((s) => [s, { correct: 0, total: 0 }]),
  ) as PlacementResult['perSection'];
  let score = 0;
  for (const item of items) {
    perSection[item.section].total += 1;
    if (answers[item.id] === item.answer) {
      perSection[item.section].correct += 1;
      score += 1;
    }
  }
  const firstWeak = SECTION_ORDER.find((s) => perSection[s].correct < 4);
  const section = firstWeak ?? 'B2';
  const startModule: Record<Section, string> = { A1: 'm01', A2: 'm21', B1: 'm41', B2: 'm61' };
  return {
    section,
    moduleId: firstWeak ? startModule[section] : 'm71',
    score,
    total: items.length,
    perSection,
  };
}
