import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import TrailPage from './TrailPage';
import SectionPage from './SectionPage';
import { ProgressProvider } from '../context/ProgressContext';

function renderAt(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <ProgressProvider>
        <Routes>
          <Route path="/" element={<TrailPage />} />
          <Route path="/trilha/:section" element={<SectionPage />} />
        </Routes>
      </ProgressProvider>
    </MemoryRouter>,
  );
}

function seedProgress(patch: Record<string, unknown>) {
  localStorage.setItem('english-zero-progress-v1', JSON.stringify({
    xp: 0, completedLessons: [], completedDialogues: [], srs: {}, studyDays: [],
    xpByDay: {}, newCardsDay: '2026-12-29', newCardsCount: 0, examBest: {},
    settings: {
      theme: 'light', voice: 'en-US', rate: 1, showTranslation: false,
      unlockAll: false, dailyGoalXp: 50, newCardsPerDay: 20,
    },
    ...patch,
  }));
}

beforeEach(() => localStorage.clear());
afterEach(() => cleanup());

describe('tela inicial (dicionário)', () => {
  it('mostra frase da próxima lição, palavras aprendidas e índice da seção atual', async () => {
    renderAt('/');
    // Frase real do primeiro exemplo da próxima lição, com tradução e áudio.
    expect(await screen.findByText('Hello! Welcome!')).toBeInTheDocument();
    expect(screen.getByText('Olá! Bem-vindo(a)!')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Ouvir a frase/ })).toBeInTheDocument();
    expect(screen.getByText(/de 3\.098 palavras/)).toBeInTheDocument();
    // Índice de módulos do A1, com palavras em inglês e teste discreto no fechado.
    expect(screen.getByRole('heading', { name: /Seção 1 · A1 — Primeiros passos/ })).toBeInTheDocument();
    expect(screen.getByText('Olá! Primeiras palavras')).toBeInTheDocument();
    expect(screen.getAllByRole('link', { name: 'fazer teste' }).length).toBeGreaterThan(0);
    // Abas de nível com quanto foi concluído.
    expect(screen.getAllByText(/0% concluído|seção 4 · 0%/).length).toBeGreaterThan(0);
  });

  it('Continuar lição vai direto à próxima lição e marca onde o aluno está', () => {
    seedProgress({ completedLessons: ['m01-l1', 'm01-l2', 'm01-l3'], completedDialogues: ['m01'] });
    renderAt('/');
    expect(screen.getByText('você está aqui')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Continuar lição/ })).toHaveAttribute('href', '/licao/m02/1');
    expect(screen.getByRole('link', { name: /Abrir a seção A1/ })).toHaveAttribute('href', '/trilha/a1');
  });

  it('seção concluída aparece nas abas e o índice marca módulos feitos', () => {
    const a1 = Array.from({ length: 20 }, (_, i) => `m${String(i + 1).padStart(2, '0')}`);
    const expansion = Array.from({ length: 8 }, (_, i) => `m${81 + i}`);
    const ids = [...a1, ...expansion];
    seedProgress({
      completedLessons: ids.flatMap((id) => [`${id}-l1`, `${id}-l2`, `${id}-l3`]),
      completedDialogues: ids,
    });
    renderAt('/');
    // Próxima lição já é do A2; a aba do A1 mostra 100%.
    expect(screen.getAllByText(/100% concluído|seção 1 · 100%/).length).toBeGreaterThan(0);
    expect(screen.getByRole('heading', { name: /Seção 2 · A2/ })).toBeInTheDocument();
  });
});

describe('página da seção', () => {
  it('mostra só os módulos da seção, com voltar e abas de troca de página', () => {
    renderAt('/trilha/a1');
    expect(screen.getByRole('heading', { name: 'Primeiros passos' })).toBeInTheDocument();
    expect(screen.getByText('Olá! Primeiras palavras')).toBeInTheDocument();
    expect(screen.queryByText('Já fez isso alguma vez?')).not.toBeInTheDocument(); // módulo do A2
    expect(screen.getByRole('link', { name: /Todas as seções/ })).toHaveAttribute('href', '/');
    expect(screen.getByRole('link', { name: /A2 ·/ })).toHaveAttribute('href', '/trilha/a2');
    expect(screen.getByRole('link', { name: /A1 ·/ })).toHaveAttribute('aria-current', 'page');
  });

  it('expansão nasce recolhida e expande com aria-expanded', () => {
    renderAt('/trilha/a1');
    expect(screen.queryByText('Vida prática em casa e na rua')).not.toBeInTheDocument();
    const toggle = screen.getByRole('button', { name: /Expansão A1/ });
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    fireEvent.click(toggle);
    expect(toggle).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByText('Vida prática em casa e na rua')).toBeInTheDocument();
  });

  it('busca filtra dentro da seção e avisa quando nada combina', () => {
    renderAt('/trilha/a1');
    fireEvent.click(screen.getByRole('button', { name: 'Buscar nesta seção' }));
    const input = screen.getByLabelText('Buscar módulo na seção A1');
    fireEvent.change(input, { target: { value: 'Vida prática' } });
    expect(screen.getByText('Vida prática em casa e na rua')).toBeInTheDocument();
    expect(screen.queryByText('Olá! Primeiras palavras')).not.toBeInTheDocument();
    fireEvent.change(input, { target: { value: 'xyzzy' } });
    expect(screen.getByText(/Nenhum módulo da seção A1 combina/)).toBeInTheDocument();
  });

  it('seção inválida volta para a tela de seções', () => {
    renderAt('/trilha/c1');
    expect(screen.getByRole('heading', { name: /Seção 1 · A1/ })).toBeInTheDocument();
  });
});
