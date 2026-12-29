import { useEffect, useState } from 'react';
import { loadAllModules, loadAllVocab, loadModule, type VocabEntry } from '../data/content';

/** Conteúdo completo sob demanda: undefined enquanto o chunk da seção baixa. */
function useAsync<T>(load: () => Promise<T>, deps: unknown[]): T | undefined {
  const [value, setValue] = useState<T | undefined>(undefined);
  useEffect(() => {
    let alive = true;
    setValue(undefined);
    load().then((v) => { if (alive) setValue(v); });
    return () => { alive = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
  return value;
}

export const useModule = (id: string) => useAsync(() => loadModule(id), [id]);
export const useAllModules = () => useAsync(loadAllModules, []);
export const useAllVocab = (): VocabEntry[] | undefined => useAsync(loadAllVocab, []);
