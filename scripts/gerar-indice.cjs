/**
 * Gera src/data/moduleIndex.json: metadados leves dos módulos (sem teoria,
 * checks, diálogos completos nem exemplos de vocabulário), para a tela
 * inicial e a página de seção carregarem sem baixar o curso inteiro.
 * O conteúdo completo é carregado sob demanda (src/data/content.ts),
 * em chunks por seção.
 *
 * Uso: npm run index  (rode sempre que editar src/data/modules/*.json;
 * o teste de conteúdo falha se o índice ficar desatualizado)
 */
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const modulesDir = path.join(root, 'src', 'data', 'modules');
const SECTION_ORDER = { A1: 0, A2: 1, B1: 2, B2: 3 };

const index = fs.readdirSync(modulesDir)
  .filter((f) => f.endsWith('.json'))
  .map((f) => JSON.parse(fs.readFileSync(path.join(modulesDir, f), 'utf8')))
  .sort((a, b) => SECTION_ORDER[a.section] - SECTION_ORDER[b.section] || a.number - b.number)
  .map((m) => ({
    id: m.id,
    section: m.section,
    number: m.number,
    title: m.title,
    subtitle: m.subtitle,
    goal: m.goal,
    icon: m.icon,
    lessonTitles: m.lessons.map((l) => l.title),
    lessonFocus: m.lessons.map((l) => l.focus),
    dialogueTitle: m.dialogue.title,
    vocabCount: m.vocab.length,
    // [palavra, lição] — suficiente para contar cartões desbloqueados/vencidos
    // na tela inicial sem baixar o vocabulário completo.
    vocabRefs: m.vocab.map((v) => [v.en, v.lesson]),
  }));

fs.writeFileSync(
  path.join(root, 'src', 'data', 'moduleIndex.json'),
  JSON.stringify(index),
);
console.log(`Índice gerado: ${index.length} módulos.`);
