import manifest from '../data/audioManifest.json';

const files = manifest as Record<string, string>;
let current: HTMLAudioElement | null = null;

export interface SpeakOpts { voice?: 'en-US' | 'en-GB'; rate?: number; slow?: boolean }

/**
 * Fala um texto em inglês: usa MP3 pré-gerado quando existe no manifesto
 * (scripts/generate-audio.cjs); senão, a voz do navegador (en-US/en-GB).
 */
export function speak(text: string, opts: SpeakOpts = {}): void {
  const clean = text.trim();
  if (!clean) return;
  stopSpeaking();
  const url = files[clean];
  if (url && !opts.slow && (opts.voice ?? 'en-US') === 'en-US') {
    current = new Audio(url);
    current.playbackRate = opts.rate ?? 1;
    current.play().catch(() => speakWithTts(clean, opts));
    return;
  }
  speakWithTts(clean, opts);
}

function speakWithTts(text: string, opts: SpeakOpts): void {
  if (!('speechSynthesis' in window)) return;
  const u = new SpeechSynthesisUtterance(text);
  u.lang = opts.voice ?? 'en-US';
  u.rate = (opts.rate ?? 1) * (opts.slow ? 0.65 : 1);
  const voices = window.speechSynthesis.getVoices();
  const match = voices.find((v) => v.lang.replace('_', '-') === u.lang)
    ?? voices.find((v) => v.lang.startsWith('en'));
  if (match) u.voice = match;
  window.speechSynthesis.speak(u);
}

export function stopSpeaking(): void {
  if (current) { current.pause(); current = null; }
  if ('speechSynthesis' in window) window.speechSynthesis.cancel();
}

export function hasEnglishVoice(): boolean {
  if (!('speechSynthesis' in window)) return false;
  return window.speechSynthesis.getVoices().some((v) => v.lang.startsWith('en'));
}
