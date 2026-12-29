import type { Section } from '../types';

/** Paleta viva por seção (classes literais para o Tailwind enxergar). */
export const SECTION_COLORS: Record<Section, {
  banner: string; node: string; soft: string; text: string; bar: string; ring: string;
}> = {
  A1: {
    banner: 'bg-leaf-500 shadow-[0_4px_0_0_#0f803c]',
    node: 'bg-leaf-500',
    soft: 'bg-leaf-100 text-leaf-800 dark:bg-leaf-800/40 dark:text-leaf-200',
    text: 'text-leaf-600 dark:text-leaf-300',
    bar: 'bg-leaf-400',
    ring: 'ring-leaf-300',
  },
  A2: {
    banner: 'bg-sky2-500 shadow-[0_4px_0_0_#0369a1]',
    node: 'bg-sky2-500',
    soft: 'bg-sky2-100 text-sky2-700 dark:bg-sky2-700/40 dark:text-sky2-300',
    text: 'text-sky2-600 dark:text-sky2-300',
    bar: 'bg-sky2-400',
    ring: 'ring-sky2-300',
  },
  B1: {
    banner: 'bg-grape-500 shadow-[0_4px_0_0_#6425c9]',
    node: 'bg-grape-500',
    soft: 'bg-grape-100 text-grape-700 dark:bg-grape-700/40 dark:text-grape-300',
    text: 'text-grape-600 dark:text-grape-300',
    bar: 'bg-grape-400',
    ring: 'ring-grape-300',
  },
  B2: {
    banner: 'bg-tang-500 shadow-[0_4px_0_0_#c2410c]',
    node: 'bg-tang-500',
    soft: 'bg-tang-100 text-tang-700 dark:bg-tang-700/40 dark:text-tang-300',
    text: 'text-tang-600 dark:text-tang-300',
    bar: 'bg-tang-400',
    ring: 'ring-tang-300',
  },
};
