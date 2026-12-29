import type { Section } from '../types';

/**
 * Variações sóbrias de índigo/azul por seção — uma única família de
 * destaque no app inteiro, sem roxo rosado/magenta (classes literais
 * para o Tailwind enxergar).
 */
export const SECTION_COLORS: Record<Section, {
  banner: string; node: string; soft: string; text: string; bar: string; ring: string;
}> = {
  A1: {
    banner: 'bg-grape-600 shadow-[0_4px_0_0_#312e81]',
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
    banner: 'bg-blue-700 shadow-[0_4px_0_0_#1e3a8a]',
    node: 'bg-blue-700',
    soft: 'bg-blue-100 text-blue-700 dark:bg-blue-700/40 dark:text-blue-300',
    text: 'text-blue-700 dark:text-blue-300',
    bar: 'bg-blue-600',
    ring: 'ring-blue-300',
  },
  B2: {
    banner: 'bg-indigo-800 shadow-[0_4px_0_0_#1e1b4b]',
    node: 'bg-indigo-800',
    soft: 'bg-indigo-100 text-indigo-800 dark:bg-indigo-800/50 dark:text-indigo-200',
    text: 'text-indigo-700 dark:text-indigo-200',
    bar: 'bg-indigo-700',
    ring: 'ring-indigo-300',
  },
};
