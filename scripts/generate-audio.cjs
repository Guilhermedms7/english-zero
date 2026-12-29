/**
 * Gera MP3 pré-gravados (voz en-US) de todos os textos em inglês do curso,
 * para o áudio funcionar igual em qualquer aparelho, sem depender da voz
 * instalada no sistema. Sem os MP3, o site usa a voz do navegador.
 *
 * Uso: npm run audio
 * Depois, commite public/audio/ e src/data/audioManifest.json.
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
}
// Alfabeto e sons (nomes das letras e palavras de exemplo vivem em alphabet.ts)
const alphabet = fs.readFileSync(path.join(root, 'src', 'data', 'alphabet.ts'), 'utf8');
for (const m of alphabet.matchAll(/example: '([^']+)'/g)) texts.add(m[1].trim());
for (const m of alphabet.matchAll(/\{ en: '([^']+)', pt:/g)) texts.add(m[1].trim());
for (const m of alphabet.matchAll(/a: '([^']+)', aPt:/g)) texts.add(m[1].trim());
for (const m of alphabet.matchAll(/b: '([^']+)', bPt:/g)) texts.add(m[1].trim());
for (const letter of 'ABCDEFGHIJKLMNOPQRSTUVWXYZ') texts.add(letter);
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
  fs.writeFileSync(
    path.join(root, 'src', 'data', 'audioManifest.json'),
    JSON.stringify(manifest, null, 0),
  );
  console.log(`Pronto: ${done}/${list.length} áudios. Falhas: ${failures.length} (o site usa a voz do navegador nesses casos).`);
  console.log('Commite public/audio/ e src/data/audioManifest.json.');
})();
