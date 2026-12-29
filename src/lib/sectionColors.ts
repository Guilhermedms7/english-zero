import type { Section } from '../types';

/**
 * Variações sóbrias de violeta/índigo por seção — uma única cor de
 * destaque no app inteiro (classes literais para o Tailwind enxergar).
 */
export const SECTION_COLORS: Record<Section, {
  banner: string; node: string; soft: string; text: string; bar: string; ring: string;
}> = {
  A1: {
    banner: 'bg-grape-600 shadow-[0_4px_0_0_#4c1d95]',
    node: 'bg-grape-600',
    soft: 'bg-grape-100 text-grape-700 dark:bg-grape-700/40 dark:text-grape-300',
    text: 'text-grape-600 dark:text-grape-300',
    bar: 'bg-grape-500',
    ring: 'ring-grape-300',
  },
  A2: {
    banner: 'bg-indigo-600 shadow-[0_4px_0_0_#3730a3]',
    node: 'bg-indigo-600',
    soft: 'bg-indigo-100 text-indigo-700 dark:bg-indigo-700/40 dark:text-indigo-300',
    text: 'text-indigo-600 dark:text-indigo-300',
    bar: 'bg-indigo-500',
    ring: 'ring-indigo-300',
  },
  B1: {
    banner: 'bg-violet-600 shadow-[0_4px_0_0_#5b21b6]',
    node: 'bg-violet-600',
    soft: 'bg-violet-100 text-violet-700 dark:bg-violet-700/40 dark:text-violet-300',
    text: 'text-violet-600 dark:text-violet-300',
    bar: 'bg-violet-500',
    ring: 'ring-violet-300',
  },
  B2: {
    banner: 'bg-purple-700 shadow-[0_4px_0_0_#581c87]',
    node: 'bg-purple-700',
    soft: 'bg-purple-100 text-purple-700 dark:bg-purple-700/40 dark:text-purple-300',
    text: 'text-purple-600 dark:text-purple-300',
    bar: 'bg-purple-500',
    ring: 'ring-purple-300',
  },
};
