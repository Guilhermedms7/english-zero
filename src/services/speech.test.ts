import { afterEach, describe, expect, it, vi } from 'vitest';
import { speak, spokenText, stopSpeaking } from './speech';

class FakeAudio {
  static instances: FakeAudio[] = [];
  playbackRate = 1;
  paused = false;
  constructor(public src: string) { FakeAudio.instances.push(this); }
  play() { return Promise.resolve(); }
  pause() { this.paused = true; }
}

afterEach(() => {
  stopSpeaking();
  FakeAudio.instances = [];
  vi.unstubAllGlobals();
});

describe('speak', () => {
  it('modo lento usa o MP3 pré-gerado com playbackRate reduzido, sem trocar de voz', async () => {
    vi.stubGlobal('Audio', FakeAudio);
    const tts = vi.fn();
    vi.stubGlobal('speechSynthesis', { speak: tts, cancel: vi.fn(), getVoices: () => [] });

    speak("I'm Ana.", { slow: true });
    await vi.waitFor(() => expect(FakeAudio.instances).toHaveLength(1));

    expect(FakeAudio.instances[0].src).toMatch(/audio\/.+\.mp3/);
    expect(FakeAudio.instances[0].playbackRate).toBeCloseTo(0.7);
    expect(tts).not.toHaveBeenCalled();
  });

  it('sem MP3, cai para a voz do navegador falando "Anna"', async () => {
    vi.stubGlobal('Audio', FakeAudio);
    const tts = vi.fn();
    vi.stubGlobal('speechSynthesis', { speak: tts, cancel: vi.fn(), getVoices: () => [] });
    class FakeUtterance { lang = ''; rate = 1; voice: unknown; constructor(public text: string) {} }
    vi.stubGlobal('SpeechSynthesisUtterance', FakeUtterance);

    speak('Ana and I study together every single morning at the library downtown.');
    await vi.waitFor(() => expect(tts).toHaveBeenCalledTimes(1));

    expect(FakeAudio.instances).toHaveLength(0);
    expect((tts.mock.calls[0][0] as FakeUtterance).text)
      .toBe('Anna and I study together every single morning at the library downtown.');
  });
});

describe('spokenText', () => {
  it('troca só o nome Ana, nunca artigo nem palavra contendo "ana"', () => {
    expect(spokenText("I'm Ana.")).toBe("I'm Anna.");
    expect(spokenText("Ana's book is here, Ana!")).toBe("Anna's book is here, Anna!");
    expect(spokenText('I ate a banana and an apple.')).toBe('I ate a banana and an apple.');
    expect(spokenText('Tom, Maya and Ms. Carter are here.')).toBe('Tom, Maya and Ms. Carter are here.');
  });
});
