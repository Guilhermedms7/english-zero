# english-zero — guia de autoria de conteúdo

Curso para brasileiros aprenderem inglês do zero: **Seção 1 · A1** (módulos 1–20),
**Seção 2 · A2** (21–40), **Seção 3 · B1** (41–60) e **Seção 4 · B2** (61–80). Teoria em PT-BR, inglês americano como padrão
(com notas de variante britânica quando relevante). Personagem recorrente: **Ana**
(brasileira que se muda para estudar/trabalhar), amigos **Tom** e **Maya**, professora
**Ms. Carter**. Histórias coerentes, com desfecho.

## Formato de cada módulo

Um arquivo JSON por módulo em `src/data/modules/`, nome `m01.json` … `m80.json`:

```json
{
  "id": "m01",
  "section": "A1",
  "number": 1,
  "title": "Olá! Primeiras palavras",
  "subtitle": "Cumprimentos e apresentações",
  "goal": "Cumprimentar, dizer seu nome e de onde você é.",
  "canDo": ["Cumprimento e me despeço", "Digo meu nome e meu país"],
  "icon": "👋",
  "lessons": [
    {
      "title": "Hello! Cumprimentos",
      "focus": "hello / hi / good morning…",
      "theory": ["Parágrafo em PT-BR…", "Outro parágrafo…"],
      "tip": { "title": "Cuidado, brasileiro!", "text": "…" },
      "examples": [{ "en": "Hello! I'm Ana.", "pt": "Olá! Eu sou a Ana.", "note": "opcional" }],
      "checks": [
        {
          "prompt": "Como você cumprimenta alguém às 9h da manhã?",
          "options": ["Good morning!", "Good night!", "Goodbye!"],
          "answer": 0,
          "explanation": "Good morning é o cumprimento da manhã…",
          "audio": "Good morning!"
        }
      ]
    }
  ],
  "vocab": [
    { "en": "hello", "pt": "olá", "ipa": "/həˈloʊ/", "pos": "expressão", "lesson": 1,
      "exampleEn": "Hello, Tom!", "examplePt": "Olá, Tom!", "note": "opcional" }
  ],
  "dialogue": {
    "title": "Ana conhece Tom",
    "setting": "Primeiro dia de aula de Ana.",
    "lines": [
      { "speaker": "Tom", "en": "Hello! I'm Tom.", "pt": "Olá! Eu sou o Tom." },
      { "speaker": "Ana", "en": "Hi, Tom. I'm Ana.", "pt": "Oi, Tom. Eu sou a Ana." }
    ]
  }
}
```

## Regras de qualidade (obrigatórias)

1. **Nada é cobrado antes de ser ensinado.** Exemplos, checagens e diálogo de um
   módulo só usam gramática dos módulos até ele (ver progressão abaixo) e vocabulário
   dele ou de temas anteriores (palavras-função e nomes próprios são livres).
2. **Exatamente 3 lições** por módulo. Cada lição: 2–4 parágrafos de teoria claros
   em PT-BR, 1 tip (erro típico de brasileiro ou macete), 4–6 exemplos, **4 checks**.
3. **Checks**: 3 opções, distratores plausíveis (erro típico), `answer` é o índice
   da correta — **varie a posição** (não deixe sempre 0). A `explanation` explica o
   porquê em PT-BR e só aparece depois de responder. `audio` opcional: frase em
   inglês para ouvir (use em ~1 check por lição; nesse caso o prompt pede para ouvir
   e as opções são o que se ouviu / significado).
4. **Vocabulário: 28–34 itens** por módulo, distribuídos entre as lições 1–3
   (campo `lesson`). Cada item: `en` (minúsculas, exceto nomes/meses/dias),
   `pt` (tradução principal, sem artigo desnecessário), `ipa` americano entre
   barras, `pos` (substantivo/verbo/adjetivo/advérbio/expressão/etc.),
   `exampleEn` curto usando a palavra e só gramática já ensinada, `examplePt`.
   Sem duplicar palavra já ensinada em módulo anterior (reciclar em exemplos é bom;
   repetir como item novo, não). Verbos na forma base; irregulares com nota das
   formas (ex.: "passado: went").
5. **Diálogo**: 8–12 falas alternando personagens, coerente, com começo/meio/fim,
   usando a gramática do módulo. Tradução fiel linha a linha.
6. Teoria acolhedora e precisa: tabelas em texto quando ajudar (use "I am / you are…"
   em linhas separadas dentro do parágrafo, com "·" separando). Nunca prometa
   "fluência"; nada de aval oficial.
7. JSON válido, UTF-8, sem comentários, sem vírgula sobrando. Aspas dentro de
   strings escapadas. Não use emojis dentro de teoria/exemplos (só no `icon`).

## Progressão gramatical (cumulativa)

- **M1** cumprimentos; pronomes I/you/he/she/we/they; be afirmativo (am/is/are) e
  contrações; países/nacionalidades básicas; what's your name?/where are you from?
- **M2** números 0–100, idade, telefone; be negativo e perguntas + respostas curtas;
  this/that; how old…?
- **M3** família/pessoas; possessivos my/your/his/her/our/their; 's de posse;
  have/has (posse); who…?
- **M4** casa/objetos; a/an/the; plural regular e irregular comum; there is/are;
  preposições de lugar in/on/under/next to/behind/in front of.
- **M5** rotina; present simple (I/you/we/they); horas (o'clock/half past);
  dias da semana; when/what time…?
- **M6** present simple he/she/it (-s/-es/-ies); advérbios de frequência
  (always/usually/often/sometimes/never) e posição; do/does perguntas e negativas.
- **M7** comida/bebida; like/love/hate + substantivo e + -ing; I'd like; some/any
  introdutório em pedidos; how much (preço) introdutório.
- **M8** compras/roupas/cores/tamanhos; this/that/these/those; how much is/are;
  too + adjetivo; try on; dinheiro.
- **M9** cidade/lugares; imperativos (turn left, go straight); preposições de lugar
  ampliadas (between/opposite/near/far from); is there…?; excuse me.
- **M10** transporte; can/can't (habilidade e permissão); perguntas wh- consolidadas
  (what/where/when/who/why/how); by bus/on foot.
- **M11** clima/estações/meses; present continuous (now/today); what's the weather
  like?; it's sunny/raining.
- **M12** corpo/saúde básica; feel + adjetivo; have a headache/a cold; need/want;
  imperativos de cuidado (rest, drink water); should só como fórmula "You should rest".
- **M13** trabalho/estudos/profissões; present simple × continuous; at/in/on com
  tempo (at 7, on Monday, in June) introdutório.
- **M14** hobbies/lazer; play/go/do; like/love/hate/enjoy + -ing; how often;
  once/twice a week; be good at.
- **M15** passado de be (was/were), yesterday/last night; datas, meses, ordinais
  1st–31st; when were you born? (fórmula).
- **M16** past simple regular (-ed e pronúncia /t/ /d/ /ɪd/); ago; last week/year.
- **M17** past simple irregular essencial (go/went, see/saw, have/had, do/did,
  come/came, eat/ate, buy/bought, think/thought, get/got, take/took, make/made,
  say/said, know/knew, give/gave, find/found, tell/told, feel/felt, leave/left,
  meet/met, speak/spoke, write/wrote, read/read, run/ran, sit/sat, stand/stood,
  bring/brought, begin/began, drink/drank, drive/drove, sleep/slept, teach/taught,
  win/won, lose/lost, pay/paid, send/sent, build/built, grow/grew, hear/heard,
  hold/held, keep/kept, let/let, put/put, set/set, cut/cut, swim/swam, sing/sang,
  choose/chose, forget/forgot, understand/understood, break/broke, wear/wore,
  catch/caught, become/became, spend/spent, fly/flew, ride/rode, wake/woke);
  did/didn't perguntas e negativas.
- **M18** planos: be going to; want to / would like to / hope to; tomorrow/next week.
- **M19** descrições e comparações: comparativo (-er/more…than) e superlativo
  (the -est/the most), irregulares good/better/best, bad/worse/worst.
- **M20** revisão A1: conectores and/but/because/so/or; leitura de avisos/e-mails
  curtos; escrita guiada; checkpoint.
- **M21** present perfect: have/has + particípio; ever/never; experiências de vida.
- **M22** present perfect × past simple; just/already/yet; for/since (básico);
  how long…?
- **M23** past continuous (was/were + -ing); when/while; histórias no passado.
- **M24** futuro: will (decisão/previsão/promessa) × going to (plano) × present
  continuous (compromisso marcado).
- **M25** obrigação/conselho: have to, must, mustn't × don't have to, should/shouldn't,
  need to.
- **M26** possibilidade/permissão/pedidos educados: can/could/may/might; could you…?;
  would you like…?; I'd rather (fórmula).
- **M27** quantidades: contáveis × incontáveis; much/many/a lot of; a few/a little;
  some/any/no; someone/anything/nothing etc.
- **M28** restaurante e comida aprofundado: cardápio, pedidos educados, quantidades,
  receitas simples (imperativos), prefer.
- **M29** viagem/hotel/aeroporto: reservas, check-in, phrasal verbs de viagem
  (get on/off, take off, check in/out, look for); present perfect de viagem.
- **M30** saúde aprofundado: sintomas, farmácia/médico, should, have to, imperativos;
  partes do corpo ampliadas.
- **M31** trabalho/entrevista: habilidades, verb patterns (want/need/decide/plan/learn
  + to; enjoy/finish/keep + -ing; good at + -ing); e-mail formal simples.
- **M32** tecnologia/comunicação: phrasal verbs comuns (turn on/off, log in, look up,
  send back…), mensagens, comparações de aparelhos.
- **M33** casa/bairro aprofundado: as…as, too/enough, relativo who/which/that
  (identificação simples), preposições de movimento (across/along/through/past).
- **M34** natureza/clima/meio ambiente: zero conditional (if + present, present),
  previsões com will, should para o planeta.
- **M35** first conditional (if/when + present, will…); planos e condições reais;
  unless só reconhecimento.
- **M36** pessoas/sentimentos/personalidade: adjetivos -ed × -ing (bored/boring),
  verb + preposição (wait for, listen to, look at, depend on), be afraid of etc.
- **M37** compras/serviços/dinheiro aprofundado: phrasal (try on, pay for, look for,
  take back), reclamações educadas, preços/descontos, sinais e avisos (passiva só
  reconhecimento em placas: "made in Brazil").
- **M38** eventos/notícias/histórias: narrativa no passado com conectores
  (first/then/after that/finally/suddenly), past continuous de fundo.
- **M39** simulado estilo A2 Key: leitura (avisos, e-mail), escuta, escrita
  (e-mail curto e historinha), fala (entrevista e foto) — sem alegar aval oficial.
- **M40** projeto final: planejar uma viagem/apresentação usando A1+A2, revisão
  integradora, checklist can-do e formatura.

## Seções B1 e B2 (expansão)

**Seção 3 · B1** (módulos 41–60) e **Seção 4 · B2** (módulos 61–80), mesmo formato
(3 lições + 1 diálogo, 28–34 itens, 4 checks/lição). A história continua: Ana é
promovida, mora nos EUA, lidera projetos, viaja, faz planos de longo prazo e, no
M80, vira mentora de uma brasileira recém-chegada. Inglês americano sempre.

**Reciclagem deliberada (obrigatória no B1/B2):** cada diálogo reusa pelo menos
8 itens de vocabulário de módulos anteriores (A1/A2/B1) usados naturalmente;
exemplos das lições também reusam vocabulário antigo. Vocabulário novo nunca
duplica item de nenhum módulo anterior (conferir com script global).

### Progressão B1 (cumulativa sobre A1+A2)

- **M41** present perfect continuous (have been doing; for/since; how long) — Ana promovida.
- **M42** past perfect (had done) × past simple; narrativa com flashback.
- **M43** reported speech: afirmações (said/told, backshift, mudanças de tempo/lugar).
- **M44** passive voice presente/passado (is made, was built; by + agente).
- **M45** second conditional (if + past, would); conselhos imaginários.
- **M46** relative clauses: who/which/that/whose/where; defining × non-defining (vírgulas).
- **M47** modals of deduction: must/might/may/can't be; certeza e especulação.
- **M48** used to × would (hábitos do passado); be used to/get used to (reconhecimento guiado).
- **M49** phrasal verbs expandidos (put off, bring up, get over, run out of, look after…).
- **M50** gerund × infinitive avançado: stop/remember/forget/try/regret + -ing × to.
- **M51** comparativos avançados: the more…, the better; much/far + comparativo; as…as reforçado.
- **M52** future continuous (will be doing) e future perfect introdutório (will have done).
- **M53** reuniões e trabalho em equipe: sugestões, concordar/discordar com educação, prazos.
- **M54** saúde e estilo de vida: sintomas detalhados, hábitos, quantidades e conselhos.
- **M55** viagem com problemas: reclamações educadas, perguntas indiretas (Do you know where…?).
- **M56** dinheiro e moradia: banco, aluguel, contas, orçamento doméstico.
- **M57** notícias e mídia: reported speech em manchetes, verbos say/tell/ask/claim.
- **M58** meio ambiente e clima: causa/efeito (because of, due to, as a result), soluções.
- **M59** relacionamentos e sentimentos: so/such, padrões com adjetivo, empatia.
- **M60** simulado B1 + projeto: apresentação no trabalho e revisão integradora.

### Progressão B2 (cumulativa sobre B1)

- **M61** third conditional (if + had done, would have done); arrependimentos.
- **M62** mixed conditionals; wish/if only (presente e passado).
- **M63** passive avançada: is being done, has been done, modais na passiva, get passive (reconhecimento).
- **M64** reported speech avançado: perguntas, ordens/pedidos, exceções do backshift.
- **M65** modals perfeitos: must have, should have, could have, might have (dedução/arrependimento).
- **M66** inversion introdutória: Never/Rarely/Seldom + auxiliar; Only when/then.
- **M67** cleft sentences: What I need is…; It was Ana who…; ênfase.
- **M68** linking words formais: however, nevertheless, furthermore, whereas, in contrast, consequently.
- **M69** collocations: make/take/do/have + substantivo; adjetivos fortes (strong coffee, heavy rain).
- **M70** phrasal verbs B2: come up with, put up with, look forward to, get away with, break down…
- **M71** registro formal × informal: e-mails, hedging (tend to, somewhat), polidez estratégica.
- **M72** liderança e negociação: apresentações, persuadir, compromissos, feedback.
- **M73** ciência e tecnologia: causa/efeito formal, processos na passiva, dados e gráficos em palavras.
- **M74** sociedade e cultura: argumentar, ensaio de opinião (estrutura), prós e contras.
- **M75** notícias de crime e lei: passiva de reporte (is said to, is believed to), vocabulário jornalístico.
- **M76** artes e entretenimento: resenhas, adjetivos graduáveis × extremos, recomendações.
- **M77** dinheiro e investimento: risco, juros, condicionais em finanças, planos de aposentadoria.
- **M78** viver fora: choque cultural, expressões idiomáticas comuns, identidade e pertencimento.
- **M79** simulado B2: leitura, escuta, escrita argumentativa curta e fala — sem aval oficial.
- **M80** projeto final e formatura B2: Ana mentora uma recém-chegada; revisão A1–B2 e próximos passos.

## Expansão lexical (módulos 81–97)

Criada em 2026-12-29 para o vocabulário cumulativo empatar com o Oxford 3000
em **todos** os níveis (metas 900/1.700/2.400/3.000). Desenho menos
disruptivo: módulos de expansão pertencem à seção do nível deles e aparecem
ao fim dela na trilha (ordenação por seção + número em `curriculum.ts`), sem
renumerar o curso nem quebrar o progresso salvo. São +8 módulos no A1
(81–88), +6 no A2 (89–94) e +3 no B1 (95–97); o B2 já estava acima do
incremento dele e não recebeu expansão. Cada módulo segue o formato padrão
(3 lições + diálogo, 32 itens), só com gramática já ensinada naquele nível,
e a história é Ana mentorando Beatriz, brasileira recém-chegada. Resultado:
925 A1, 828 A2, 720 B1, 625 B2 = 3.098 itens únicos (cumulativo
925/1.753/2.473/3.098). Os simulados continuam cobrindo os módulos 1–80.

## Diagnóstico, desbloqueio, leitura e projetos (2026-12-29)

- **Diagnóstico inicial** (`/diagnostico`): 20 itens (5 por seção) do banco em
  `src/data/diagnostic.ts`; sugere a primeira seção sem domínio (≥4/5).
  Estimativa de partida, não certificado. Aplicar não apaga progresso nem
  marca lições como concluídas.
- **Provas de desbloqueio** (critérios em `src/lib/exam.ts`): módulo = 20 itens
  dos módulos anteriores necessários, nota mínima de 75% (até 5 erros, como
  no Duolingo); seção = 20 itens da seção anterior inteira, nota mínima de
  75% (até 5 erros). Itens sorteados de banco maior (checks reais dos módulos + banco
  diagnóstico + produção digitada de vocabulário), ~25% escuta e ~25%
  produção, sem feedback durante a prova, correção com
  temas para revisar só no fim. Refazer sorteia itens novos. Seção/módulo
  bloqueados continuam visíveis (títulos e objetivos); só as lições travam.
- **Leitura graduada** (`src/data/reading/{a1,a2,b1,b2}.json`): 8 textos por
  seção (A1 ~60–100, A2 ~120–180, B1 ~220–320, B2 ~350–500 palavras), só
  vocabulário/gramática já ensinados até a seção, tradução oculta por
  parágrafo, glossário, 4–6 perguntas (ideia principal/detalhe/inferência/
  vocabulário). Frases ≤180 caracteres para o MP3 frase a frase.
- **Projetos de seção** (`src/data/projects.ts`): tarefa concreta + roteiro +
  rubrica de autoavaliação + modelo oculto. Sem correção automática fingida.
- **Escolhas em diálogos**: campo opcional `dialogue.choice` (1 diálogo por
  seção: m10, m29, m53, m72), ramificação simples que converge.
- **Progresso por habilidade** (`src/lib/skills.ts`): métricas derivadas só
  de dados coletados, cada uma documentando o que mede e não mede.
