/**
 * Fala um texto em inglês: usa MP3 pré-gerado quando existe no manifesto
 * (scripts/generate-audio.cjs), inclusive no modo lento — só reduz o
 * playbackRate, sem trocar de voz. A voz do navegador é só o fallback de
 * quando não há MP3 (ou o MP3 falha ao tocar).
 *
 * O manifesto (428 KB) também carrega sob demanda, fora do bundle inicial.
 */

export interface SpeakOpts { voice?: 'en-US' | 'en-GB'; rate?: number; slow?: boolean }

/**
 * Texto como deve ser FALADO (o exibido não muda): o TTS em inglês soletra
 * "Ana" como A-N-A; "Anna" ele lê como nome. Só o nome próprio, com
 * maiúscula e palavra inteira — nunca o artigo "a" nem palavras com "ana".
 * Tom, Maya e Ms. Carter já são lidos como nomes pelo TTS en-US.
 */
export function spokenText(text: string): string {
  return text.replace(/\bAna(?='s\b|\b)/g, 'Anna');
}

let manifestPromise: Promise<Record<string, string>> | null = null;
function loadManifest(): Promise<Record<string, string>> {
  manifestPromise ??= import('../data/audioManifest.json')
    .then((m) => m.default as Record<string, string>)
    .catch(() => ({}));
  return manifestPromise;
}

let current: HTMLAudioElement | null = null;
let generation = 0;

export function speak(text: string, opts: SpeakOpts = {}): void {
  const clean = text.trim();
  if (!clean) return;
  stopSpeaking();
  const gen = ++generation;
  if ((opts.voice ?? 'en-US') !== 'en-US') {
    speakWithTts(clean, opts);
    return;
  }
  void loadManifest().then((files) => {
    if (gen !== generation) return; // outra fala começou no meio do caminho
    const url = files[clean];
    if (!url) {
      speakWithTts(clean, opts);
      return;
    }
    current = new Audio(url);
    current.playbackRate = (opts.rate ?? 1) * (opts.slow ? 0.7 : 1);
    current.play().catch(() => { if (gen === generation) speakWithTts(clean, opts); });
  });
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
