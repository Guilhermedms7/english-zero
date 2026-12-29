# english-zero 🇺🇸

**Inglês do zero ao A2, para brasileiros.** Site de estudo com teoria em português,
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
- Cada módulo: **3 lições** (teoria em PT-BR, dica para brasileiros, exemplos com áudio,
  palavras novas com IPA, checagens e prática gerada) + **1 diálogo** com tradução
  oculta (clique para revelar).
- **Alfabeto com som**: toque no A e ouça “êi”; treino de soletração como ao telefone.
- **Sons difíceis para brasileiros**: TH, ship × sheep, R × H, consoante final sem “i”,
  L final, finais -ed/-s, schwa e ritmo — com pares mínimos e quiz de escuta.
- **Flashcards SRS** (SM-2 simplificado): inglês→português, português→inglês e só escuta,
  com teto de cartões novos por dia.
- **Simulados** cronometrados de A1 e A2 com escuta e escrita guiada.
- Progresso, XP, sequência de dias, meta diária e **backup** em JSON — tudo no
  navegador (localStorage), sem conta e sem servidor.

## Selo honesto

O english-zero cobre o núcleo gramatical e o vocabulário de alta frequência do A1 e do
A2 do Quadro Europeu Comum (CEFR), usando como referência os descritores “can do” do
Conselho da Europa, o inventário gramatical British Council/EAQUALS e o formato/vocabulário
do A2 Key da Cambridge. **Não é um curso oficial, não tem aval de nenhuma instituição e
não promete nota em exame.** Fala é treinada por imitação (shadowing), sem correção
automática; escrita livre é comparada com texto-modelo, sem correção automática.
Veja [docs/mapa-a1-a2.md](docs/mapa-a1-a2.md) para a cobertura detalhada e as ressalvas.

## Rodando localmente

```bash
npm install
npm run dev      # desenvolvimento
npm test         # testes (inclui validação de todo o conteúdo)
npm run build    # build de produção em dist/
```

## Áudio

Por padrão, o áudio usa a voz do navegador (en-US ou en-GB, nas configurações).
Para áudio idêntico em qualquer aparelho, gere os MP3 pré-gravados uma vez:

```bash
npm run audio    # baixa os MP3 para public/audio/ e gera o manifesto
```

Depois, commite `public/audio/` e `src/data/audioManifest.json`.

## Estrutura

- `src/data/modules/m01.json … m40.json` — todo o conteúdo do curso (veja
  [docs/autoria.md](docs/autoria.md) para o formato e as regras de qualidade).
- `src/data/alphabet.ts` — alfabeto e sons.
- `src/lib/exercises.ts` — prática gerada só com vocabulário já ensinado.
- `src/lib/core.ts` — SRS, embaralhamento, datas, normalização de respostas.
- `src/data/content.test.ts` — validação automática do currículo (contagens,
  duplicações, posição das respostas, IPA, diálogos).

## Stack

React 18 + TypeScript + Vite + Tailwind CSS + React Router (HashRouter, funciona em
qualquer hospedagem estática) + Vitest.
