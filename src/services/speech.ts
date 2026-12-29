/**
 * Fala um texto em inglês: usa MP3 pré-gerado quando existe no manifesto
 * (scripts/generate-audio.cjs), inclusive no modo lento — só reduz o
 * playbackRate, sem trocar de voz. A voz do navegador é só o fallback de
 * quando não há MP3 (ou o MP3 falha ao tocar).
 *
 * O manifesto é dividido em 8 arquivos (audioManifest-0..7.json) e só a
 * parte do texto pedido carrega, sob demanda, fora do bundle inicial.
 * A função de hash precisa ser idêntica à do script de geração.
 */

export interface SpeakOpts { voice?: 'en-US' | 'en-GB'; rate?: number; slow?: boolean; pauseMs?: number }

/**
 * Texto como deve ser FALADO (o exibido não muda): o TTS em inglês soletra
 * "Ana" como A-N-A; "Anna" ele lê como nome. Só o nome próprio, com
 * maiúscula e palavra inteira — nunca o artigo "a" nem palavras com "ana".
 * Tom, Maya e Ms. Carter já são lidos como nomes pelo TTS en-US.
 */
export function spokenText(text: string): string {
  return text.replace(/\bAna(?='s\b|\b)/g, 'Anna');
}

const SHARDS = 8;
export function manifestShard(text: string): number {
  let h = 5381;
  for (let i = 0; i < text.length; i++) h = ((h * 33) + text.charCodeAt(i)) >>> 0;
  return h % SHARDS;
}

const shardLoaders: Array<() => Promise<{ default: Record<string, string> }>> = [
  () => import('../data/audioManifest-0.json'),
  () => import('../data/audioManifest-1.json'),
  () => import('../data/audioManifest-2.json'),
  () => import('../data/audioManifest-3.json'),
  () => import('../data/audioManifest-4.json'),
  () => import('../data/audioManifest-5.json'),
  () => import('../data/audioManifest-6.json'),
  () => import('../data/audioManifest-7.json'),
];
const shardPromises = new Map<number, Promise<Record<string, string>>>();
function loadShard(text: string): Promise<Record<string, string>> {
  const idx = manifestShard(text);
  let p = shardPromises.get(idx);
  if (!p) {
    p = shardLoaders[idx]().then((m) => m.default).catch(() => ({}));
    shardPromises.set(idx, p);
  }
  return p;
}

let current: HTMLAudioElement | null = null;
let generation = 0;

async function playMp3(text: string, opts: SpeakOpts, gen: number): Promise<boolean> {
  const files = await loadShard(text);
  if (gen !== generation) return true; // cancelado: não cair para TTS
  const url = files[text];
  if (!url) return false;
  return new Promise<boolean>((resolve) => {
    const audio = new Audio(url);
    current = audio;
    audio.playbackRate = (opts.rate ?? 1) * (opts.slow ? 0.7 : 1);
    let settled = false;
    const done = (ok: boolean) => { if (!settled) { settled = true; resolve(ok); } };
    audio.onended = () => done(true);
    audio.onerror = () => done(false);
    audio.play().catch(() => done(false));
    // Cancelamento (stopSpeaking/outra fala) pausa o áudio sem disparar
    // ended; observa a geração para a sequência não ficar pendurada.
    const timer = setInterval(() => {
      if (gen !== generation) { clearInterval(timer); done(true); }
      if (settled) clearInterval(timer);
    }, 50);
  });
}

export function speak(text: string, opts: SpeakOpts = {}): void {
  const clean = text.trim();
  if (!clean) return;
  stopSpeaking();
  const gen = ++generation;
  if ((opts.voice ?? 'en-US') !== 'en-US') {
    speakWithTts(clean, opts);
    return;
  }
  void playMp3(clean, opts, gen).then((ok) => {
    if (!ok && gen === generation) speakWithTts(clean, opts);
  });
}

/**
 * Toca textos em sequência com a mesma voz dos MP3 (soletração letra a
 * letra, alfabeto inteiro, diálogo inteiro). Texto sem MP3 cai para o TTS
 * só naquele item. Trocar de palavra/página cancela via stopSpeaking() ou
 * qualquer speak() novo.
 */
export function speakSequence(texts: string[], opts: SpeakOpts = {}): void {
  const items = texts.map((t) => t.trim()).filter(Boolean);
  if (!items.length) return;
  stopSpeaking();
  const gen = ++generation;
  const pause = opts.pauseMs ?? (opts.slow ? 450 : 180);
  void (async () => {
    for (const item of items) {
      if (gen !== generation) return;
      if ((opts.voice ?? 'en-US') === 'en-US') {
        const ok = await playMp3(item, opts, gen);
        if (gen !== generation) return;
        if (!ok) speakWithTts(item, opts);
      } else {
        speakWithTts(item, opts);
      }
      await new Promise((r) => setTimeout(r, pause));
    }
  })();
}

function speakWithTts(text: string, opts: SpeakOpts): void {
  if (!('speechSynthesis' in window)) return;
  const u = new SpeechSynthesisUtterance(spokenText(text));
  u.lang = opts.voice ?? 'en-US';
  u.rate = (opts.rate ?? 1) * (opts.slow ? 0.65 : 1);
  const voices = window.speechSynthesis.getVoices();
  const match = voices.find((v) => v.lang.replace('_', '-') === u.lang)
    ?? voices.find((v) => v.lang.startsWith('en'));
  if (match) u.voice = match;
  window.speechSynthesis.speak(u);
}

export function stopSpeaking(): void {
  generation++;
  if (current) { current.pause(); current = null; }
  if ('speechSynthesis' in window) window.speechSynthesis.cancel();
}

export function hasEnglishVoice(): boolean {
  if (!('speechSynthesis' in window)) return false;
  return window.speechSynthesis.getVoices().some((v) => v.lang.startsWith('en'));
}
