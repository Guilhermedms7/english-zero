/**
 * Gera MP3 pré-gravados (voz en-US) de todos os textos em inglês do curso,
 * para o áudio funcionar igual em qualquer aparelho, sem depender da voz
 * instalada no sistema. Sem os MP3, o site usa a voz do navegador.
 *
 * Uso: npm run audio
 * Depois, commite public/audio/ e src/data/audioManifest-*.json.
 */
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const root = path.join(__dirname, '..');
const audioDir = path.join(root, 'public', 'audio');
fs.mkdirSync(audioDir, { recursive: true });

const texts = new Set();
const modulesDir = path.join(root, 'src', 'data', 'modules');
for (const file of fs.readdirSync(modulesDir).filter((f) => f.endsWith('.json'))) {
  const mod = JSON.parse(fs.readFileSync(path.join(modulesDir, file), 'utf8'));
  for (const lesson of mod.lessons) {
    for (const ex of lesson.examples) texts.add(ex.en.trim());
    for (const check of lesson.checks) if (check.audio) texts.add(check.audio.trim());
  }
  for (const v of mod.vocab) {
    texts.add(v.en.trim());
    texts.add(v.exampleEn.trim());
  }
  for (const line of mod.dialogue.lines) texts.add(line.en.trim());
  if (mod.dialogue.choice) {
    for (const opt of mod.dialogue.choice.options) {
      texts.add(opt.en.trim());
      texts.add(opt.replyEn.trim());
    }
  }
}
// Alfabeto e sons (nomes das letras e palavras de exemplo vivem em alphabet.ts)
const alphabet = fs.readFileSync(path.join(root, 'src', 'data', 'alphabet.ts'), 'utf8');
for (const m of alphabet.matchAll(/example: '([^']+)'/g)) texts.add(m[1].trim());
for (const m of alphabet.matchAll(/\{ en: '([^']+)', pt:/g)) texts.add(m[1].trim());
for (const m of alphabet.matchAll(/a: '([^']+)', aPt:/g)) texts.add(m[1].trim());
for (const m of alphabet.matchAll(/b: '([^']+)', bPt:/g)) texts.add(m[1].trim());
for (const letter of 'ABCDEFGHIJKLMNOPQRSTUVWXYZ') texts.add(letter);
// Diagnóstico/provas de desbloqueio: áudios de escuta do banco de itens
const diagnostic = fs.readFileSync(path.join(root, 'src', 'data', 'diagnostic.ts'), 'utf8');
for (const m of diagnostic.matchAll(/audio: '([^']+)'/g)) texts.add(m[1].trim());
// Leitura graduada: cada frase dos parágrafos + glossário
const readingDir = path.join(root, 'src', 'data', 'reading');
if (fs.existsSync(readingDir)) {
  for (const file of fs.readdirSync(readingDir).filter((f) => f.endsWith('.json'))) {
    for (const text of JSON.parse(fs.readFileSync(path.join(readingDir, file), 'utf8'))) {
      for (const p of text.paragraphs) {
        for (const sentence of p.en.match(/[^.!?]+[.!?]+["”']?|\S[^.!?]*$/g) ?? []) {
          texts.add(sentence.trim());
        }
      }
      for (const g of text.glossary) texts.add(g.en.trim());
    }
  }
}
// Projetos de seção: frases do texto-modelo
const projects = fs.readFileSync(path.join(root, 'src', 'data', 'projects.ts'), 'utf8');
for (const m of projects.matchAll(/modelEn: '([^']+)'/g)) {
  for (const sentence of m[1].match(/[^.!?]+[.!?]+["”']?|\S[^.!?]*$/g) ?? []) {
    texts.add(sentence.trim());
  }
}
// Frase de teste de voz das Configurações (SettingsPage)
texts.add('Hello! This is my voice.');
texts.delete('');

const list = [...texts].filter((t) => t.length <= 180);
console.log(`Total de áudios a processar: ${list.length}`);

// Texto como deve ser FALADO: o TTS em inglês soletra "Ana" (A-N-A);
// "Anna" ele lê como nome. A chave do manifesto continua sendo o texto
// exibido; o arquivo é gerado (e nomeado) a partir do texto falado.
// Manter em sincronia com spokenText() em src/services/speech.ts.
const spokenText = (text) => text.replace(/\bAna(?='s\b|\b)/g, 'Anna');

const manifest = {};
async function fetchAudio(text) {
  const spoken = spokenText(text);
  const hash = crypto.createHash('md5').update(spoken).digest('hex').slice(0, 12);
  const fileName = `${hash}.mp3`;
  const filePath = path.join(audioDir, fileName);
  manifest[text] = `audio/${fileName}`;
  if (fs.existsSync(filePath) && fs.statSync(filePath).size > 100) return;
  const url = `https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob&tl=en&q=${encodeURIComponent(spoken)}`;
  const res = await fetch(url, { headers: { 'User-Agent': 'Mozilla/5.0' } });
  if (!res.ok) throw new Error(`HTTP ${res.status} para "${text}"`);
  const buffer = Buffer.from(await res.arrayBuffer());
  if (buffer.length <= 100) throw new Error(`Download suspeito para "${text}"`);
  fs.writeFileSync(filePath, buffer);
}

(async () => {
  let done = 0;
  const failures = [];
  for (let i = 0; i < list.length; i += 5) {
    await Promise.all(list.slice(i, i + 5).map(async (text) => {
      try { await fetchAudio(text); done++; }
      catch (err) { failures.push(err.message); console.warn('Aviso:', err.message); }
    }));
    if (done % 100 === 0) console.log(`Progresso: ${done}/${list.length}`);
    await new Promise((r) => setTimeout(r, 60));
  }
  // Manifesto dividido em 8 partes (hash idêntico ao de speech.ts): o site
  // carrega só a parte do texto pedido, sem chunk gigante.
  const shardOf = (text) => {
    let h = 5381;
    for (let i = 0; i < text.length; i++) h = ((h * 33) + text.charCodeAt(i)) >>> 0;
    return h % 8;
  };
  const shards = Array.from({ length: 8 }, () => ({}));
  for (const [text, file] of Object.entries(manifest)) shards[shardOf(text)][text] = file;
  shards.forEach((shard, i) => {
    fs.writeFileSync(
      path.join(root, 'src', 'data', `audioManifest-${i}.json`),
      JSON.stringify(shard, null, 0),
    );
  });
  const oldManifest = path.join(root, 'src', 'data', 'audioManifest.json');
  if (fs.existsSync(oldManifest)) fs.unlinkSync(oldManifest);
  console.log(`Pronto: ${done}/${list.length} áudios. Falhas: ${failures.length} (o site usa a voz do navegador nesses casos).`);
  console.log('Commite public/audio/ e src/data/audioManifest-*.json.');
})();
