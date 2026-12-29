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

describe('tela inicial (escuro neutro editorial)', () => {
  it('mostra hero enxuto, seções do curso, revisão rápida sem card de meta', async () => {
    renderAt('/');
    expect(screen.getByRole('heading', { name: 'english-zero' })).toBeInTheDocument();
    expect(screen.getByText('Do zero ao B2 · teoria em português')).toBeInTheDocument();
    expect(screen.getByText(/0 \/ 291 lições/)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Continuar lição/ })).toHaveAttribute('href', '/licao/m01/1');
    // Seções como cards com código, título e abrir seção.
    expect(screen.getByRole('heading', { name: 'Seções do curso' })).toBeInTheDocument();
    expect(screen.getByText(/Seção 1 · A1/)).toBeInTheDocument();
    expect(screen.getByText('Primeiros passos')).toBeInTheDocument();
    expect(screen.getAllByRole('link', { name: /Abrir seção/ })[0]).toHaveAttribute('href', '/trilha/a1');
    expect(screen.getAllByRole('link', { name: /Prévia/ })[0]).toHaveAttribute('href', '/trilha/a2');
    // Painel lateral: meta e revisão rápida sem cartões ainda.
    expect(screen.getByRole('heading', { name: 'Revisão rápida' })).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'Meta de hoje' })).not.toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /Revisão rápida/ })).toBeInTheDocument();
    expect(screen.getByText(/Conclua a primeira lição/)).toBeInTheDocument();
    // Diagnóstico e leitura continuam acessíveis pelo painel.
    expect(screen.getByRole('link', { name: /Diagnóstico/ })).toHaveAttribute('href', '/diagnostico');
    expect(screen.getByRole('link', { name: /Leitura e escuta/ })).toHaveAttribute('href', '/leitura');
  });

  it('Continuar lição vai direto à próxima lição', () => {
    seedProgress({ completedLessons: ['m01-l1', 'm01-l2', 'm01-l3'], completedDialogues: ['m01'] });
    renderAt('/');
    expect(screen.getByRole('link', { name: /Continuar lição/ })).toHaveAttribute('href', '/licao/m02/1');
  });

  it('revisão rápida vira o cartão real e responder avança a fila', async () => {
    seedProgress({ completedLessons: ['m01-l1'] });
    renderAt('/');
    const flip = await screen.findByRole('button', { name: 'Virar cartão' });
    fireEvent.click(flip);
    const remembered = await screen.findByRole('button', { name: 'Lembrei' });
    fireEvent.click(remembered);
    fireEvent.click(screen.getByRole('button', { name: /Próximo/ }));
    // Avançou para o próximo cartão da fila.
    expect(await screen.findByRole('button', { name: 'Virar cartão' })).toBeInTheDocument();
    expect(screen.getByText(/2 de/)).toBeInTheDocument();
  });

  it('seção concluída mostra 100% e selo de concluída', () => {
    const a1 = Array.from({ length: 20 }, (_, i) => `m${String(i + 1).padStart(2, '0')}`);
    const expansion = Array.from({ length: 8 }, (_, i) => `m${81 + i}`);
    const ids = [...a1, ...expansion];
    seedProgress({
      completedLessons: ids.flatMap((id) => [`${id}-l1`, `${id}-l2`, `${id}-l3`]),
      completedDialogues: ids,
    });
    renderAt('/');
    expect(screen.getByText('100%')).toBeInTheDocument();
    expect(screen.getByText(/Seção concluída/)).toBeInTheDocument();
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
    expect(screen.getByRole('heading', { name: 'english-zero' })).toBeInTheDocument();
  });
});
