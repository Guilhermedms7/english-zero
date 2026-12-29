# english-zero 🇺🇸

**Inglês americano do zero ao B2, para brasileiros.** Site de estudo com teoria em português,
áudio em tudo, exercícios variados, diálogos, flashcards com repetição espaçada e
simulados — no mesmo método do [nihongo-zero](https://github.com/Guilhermedms7/nihongo-zero):
ninguém é cobrado por nada que ainda não foi ensinado.

## O curso

- **Seção 1 · A1** (módulos 1–20): cumprimentos, be, números, família, casa, rotina,
  comida, compras, cidade, transporte, clima, saúde básica, trabalho, hobbies,
  passado, planos com *going to* e comparações.
- **Seção 2 · A2** (módulos 21–40): present perfect, past continuous, *will* × *going to*,
  obrigação/conselho, pedidos educados, quantidades, restaurante, viagem, saúde,
  trabalho/entrevista, tecnologia, condicionais zero e first, histórias, simulado
  estilo A2 Key e projeto final.
- **Seção 3 · B1** (módulos 41–60): present perfect continuous, past perfect, reported
  speech, passive voice, second conditional, relative clauses, dedução, *used to*,
  phrasal verbs, reuniões, mídia, meio ambiente e simulado B1.
- **Seção 4 · B2** (módulos 61–80): third/mixed conditionals, *wish*, passiva avançada,
  modais perfeitos, inversion, cleft sentences, conectores formais, collocations,
  registro, negociação, ciência, argumentação, crime e lei, artes, investimento,
  simulado B2 e formatura — Ana vira mentora de uma recém-chegada.
- **Expansão lexical** (módulos 81–97, ao fim da seção de cada nível): +8 módulos no
  A1, +6 no A2 e +3 no B1 com as palavras de alta frequência que faltavam — Ana
  mentorando Beatriz, recém-chegada — para o vocabulário cumulativo empatar com o
  Oxford 3000 em todos os níveis.
- **97 módulos, 291 lições, 97 diálogos, 3.098 palavras e expressões** (925 A1 + 828 A2 +
  720 B1 + 625 B2; cumulativo 925 / 1.753 / 2.473 / 3.098 contra 900 / 1.700 / 2.400 /
  3.000 do Oxford 3000), sem duplicações, com reciclagem deliberada de vocabulário
  antigo nos diálogos e exemplos dos módulos seguintes.
- **Trilha navegável**: tela de seções A1–B2 com progresso por nível e página
  própria por seção (só os módulos dela), botão “continuar de onde parei”,
  grupos recolhíveis e busca por módulo/tema — sem rolagem infinita. O conteúdo
  de cada seção carrega sob demanda, então a abertura não baixa o curso inteiro.
- Cada módulo: **3 lições** (teoria em PT-BR, dica para brasileiros, exemplos com áudio,
  palavras novas com IPA, checagens e prática gerada) + **1 diálogo** com tradução
  oculta (clique para revelar).
- **Alfabeto com som**: toque no A e ouça “êi”; treino de soletração como ao telefone.
- **Sons difíceis para brasileiros**: TH, ship × sheep, R × H, consoante final sem “i”,
  L final, finais -ed/-s, schwa e ritmo — com pares mínimos e quiz de escuta.
- **Flashcards SRS** (SM-2 simplificado): inglês→português, português→inglês e só escuta,
  com teto de cartões novos por dia.
- **Simulados** cronometrados de A1, A2, B1 e B2 com escuta e escrita guiada.
- **Diagnóstico inicial** (20 questões A1–B2) que sugere onde começar, sem apagar
  progresso, e **provas de desbloqueio** estilo Duolingo: módulo bloqueado oferece
  teste de 20 questões dos módulos anteriores (nota mínima de 75%, até
  5 erros, como no Duolingo) e seção bloqueada, prova de 30 questões da
  seção anterior inteira (83%, até 5 erros) — itens sorteados de um banco
  maior (gramática, vocabulário, escuta e produção digitada), sem feedback
  durante a prova. Módulos pulados não são marcados como concluídos.
- **Progresso por habilidade**: painel de leitura, escuta, escrita guiada, fala,
  vocabulário e gramática, com o que cada métrica mede e não mede.
- **Leitura e escuta graduadas**: 32 textos (8 por seção, de ~60 a ~500 palavras)
  com áudio frase a frase, tradução oculta, glossário e perguntas de ideia
  principal, detalhe, inferência e vocabulário.
- **Projeto por seção** (apresentar-se, planejar viagem, defender opinião,
  apresentar proposta) com roteiro, rubrica de autoavaliação e modelo oculto;
  diálogos com **escolhas do aluno** (1 por seção) que ramificam e convergem.
- **Fala com feedback**: reconhecimento de fala do navegador (en-US) no shadowing e nas falas da Ana nos diálogos, com score de similaridade — quando o navegador suporta.
- Progresso, XP, sequência de dias, meta diária e **backup** em JSON — tudo no
  navegador (localStorage), sem conta e sem servidor.

## Selo honesto

O english-zero cobre o núcleo gramatical e o vocabulário de alta frequência do A1 ao B2
do Quadro Europeu Comum (CEFR), usando como referência os descritores “can do” do
Conselho da Europa, o inventário gramatical British Council/EAQUALS e o formato/vocabulário
do A2 Key da Cambridge. **Não é um curso oficial, não tem aval de nenhuma instituição e
não promete nota em exame.** A fala tem feedback automático simples (reconhecimento do
navegador + score de similaridade), que não é nota oficial de pronúncia; a escrita livre
é comparada com texto-modelo, sem correção automática. Também não tem o volume de
prática, a comunidade nem os anos de testes de um app comercial grande.
Veja [docs/mapa-a1-b2.md](docs/mapa-a1-b2.md) para a cobertura detalhada e as ressalvas.

## Rodando localmente

```bash
npm install
npm run dev      # desenvolvimento
npm test         # testes (inclui validação de todo o conteúdo)
npm run build    # build de produção em dist/
```

## Áudio

Por padrão, o áudio usa a voz americana do navegador (en-US).
Para áudio idêntico em qualquer aparelho, gere os MP3 pré-gravados uma vez:

```bash
npm run audio    # baixa os MP3 para public/audio/ e gera o manifesto
```

Depois, commite `public/audio/` e `src/data/audioManifest.json`.

## Estrutura

- `src/data/modules/m01.json … m97.json` — todo o conteúdo do curso (veja
  [docs/autoria.md](docs/autoria.md) para o formato e as regras de qualidade).
- `src/data/alphabet.ts` — alfabeto e sons.
- `src/lib/exercises.ts` — prática gerada só com vocabulário já ensinado.
- `src/lib/core.ts` — SRS, embaralhamento, datas, normalização de respostas.
- `src/data/content.test.ts` — validação automática do currículo (contagens,
  duplicações, posição das respostas, IPA, diálogos).

## Stack

React 18 + TypeScript + Vite + Tailwind CSS + React Router (HashRouter, funciona em
qualquer hospedagem estática) + Vitest.
