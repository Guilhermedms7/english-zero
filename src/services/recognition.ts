/**
 * Reconhecimento de fala do navegador (Web Speech API), en-US.
 * Nem todo navegador suporta (Chrome/Edge sim; Firefox não) — quem usa
 * deve checar recognitionSupported() e oferecer fallback gracioso.
 */

interface SpeechRecognitionLike {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

type RecognitionCtor = new () => SpeechRecognitionLike;

function ctor(): RecognitionCtor | null {
  const w = window as unknown as Record<string, unknown>;
  return (w.SpeechRecognition as RecognitionCtor) ?? (w.webkitSpeechRecognition as RecognitionCtor) ?? null;
}

export function recognitionSupported(): boolean {
  return typeof window !== 'undefined' && ctor() !== null;
}

export interface ListenResult {
  transcript: string;
  score: number; // 0–100, similaridade com a frase-alvo
}

/** Ouve uma frase e compara com o alvo. Rejeita com mensagem em PT-BR. */
export function listenOnce(target: string): Promise<ListenResult> {
  const Ctor = ctor();
  if (!Ctor) return Promise.reject(new Error('Este navegador não tem reconhecimento de fala.'));
  return new Promise((resolve, reject) => {
    const rec = new Ctor();
    rec.lang = 'en-US';
    rec.interimResults = false;
    rec.maxAlternatives = 3;
    let settled = false;
    const timer = window.setTimeout(() => {
      if (!settled) { settled = true; rec.stop(); reject(new Error('Não ouvi nada — tente de novo, falando perto do microfone.')); }
    }, 12000);
    rec.onresult = (event) => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timer);
      const alternatives = Array.from(event.results[0] ?? []).map((a) => a.transcript);
      const best = alternatives
        .map((t) => ({ transcript: t, score: similarity(target, t) }))
        .sort((a, b) => b.score - a.score)[0];
      resolve(best ?? { transcript: '', score: 0 });
    };
    rec.onerror = (event) => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timer);
      reject(new Error(
        event.error === 'not-allowed' || event.error === 'service-not-allowed'
          ? 'O microfone foi bloqueado. Libere o acesso ao microfone para praticar a fala.'
          : event.error === 'no-speech'
            ? 'Não ouvi nada — tente de novo, falando perto do microfone.'
            : 'O reconhecimento de fala falhou agora. Tente de novo.',
      ));
    };
    rec.onend = () => {
      if (!settled) { settled = true; window.clearTimeout(timer); reject(new Error('Não ouvi nada — tente de novo.')); }
    };
    rec.start();
  });
}

const CONTRACTIONS: Record<string, string> = {
  "i'm": 'i am', "you're": 'you are', "he's": 'he is', "she's": 'she is',
  "it's": 'it is', "we're": 'we are', "they're": 'they are',
  "don't": 'do not', "doesn't": 'does not', "didn't": 'did not',
  "can't": 'cannot', "won't": 'will not', "isn't": 'is not', "aren't": 'are not',
  "wasn't": 'was not', "weren't": 'were not', "haven't": 'have not', "hasn't": 'has not',
  "i've": 'i have', "we've": 'we have', "they've": 'they have',
  "i'll": 'i will', "you'll": 'you will', "we'll": 'we will',
  "i'd": 'i would', "let's": 'let us', "that's": 'that is', "there's": 'there is',
};

export function normalizeSpeech(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[’]/g, "'")
    .replace(/[^a-z0-9' ]/g, ' ')
    .split(/\s+/)
    .filter(Boolean)
    .flatMap((w) => (CONTRACTIONS[w] ?? w).split(' '));
}

/** Similaridade palavra a palavra (LCS), 0–100. */
export function similarity(target: string, heard: string): number {
  const a = normalizeSpeech(target);
  const b = normalizeSpeech(heard);
  if (a.length === 0 || b.length === 0) return 0;
  const dp: number[] = new Array(b.length + 1).fill(0);
  for (let i = 1; i <= a.length; i++) {
    let prev = 0;
    for (let j = 1; j <= b.length; j++) {
      const tmp = dp[j];
      dp[j] = a[i - 1] === b[j - 1] ? prev + 1 : Math.max(dp[j], dp[j - 1]);
      prev = tmp;
    }
  }
  const lcs = dp[b.length];
  return Math.round((2 * lcs * 100) / (a.length + b.length));
}
