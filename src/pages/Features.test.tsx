import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import TrailPage from './TrailPage';
import SectionPage from './SectionPage';
import DiagnosticPage from './DiagnosticPage';
import ReadingPage from './ReadingPage';
import ProjectPage from './ProjectPage';
import { ProgressProvider } from '../context/ProgressContext';

function renderAt(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <ProgressProvider>
        <Routes>
          <Route path="/" element={<TrailPage />} />
          <Route path="/trilha/:section" element={<SectionPage />} />
          <Route path="/diagnostico" element={<DiagnosticPage />} />
          <Route path="/desbloquear/:section" element={<DiagnosticPage />} />
          <Route path="/desbloquear-modulo/:moduleId" element={<DiagnosticPage />} />
          <Route path="/leitura" element={<ReadingPage />} />
          <Route path="/leitura/:textId" element={<ReadingPage />} />
          <Route path="/projeto/:section" element={<ProjectPage />} />
        </Routes>
      </ProgressProvider>
    </MemoryRouter>,
  );
}

beforeEach(() => localStorage.clear());
afterEach(() => cleanup());

describe('diagnóstico, desbloqueio e painel', () => {
  it('tela de seções mostra diagnóstico, leitura e painel por habilidade', () => {
    renderAt('/');
    expect(screen.getByRole('link', { name: /Diagnóstico/ })).toHaveAttribute('href', '/diagnostico');
    expect(screen.getByRole('link', { name: /Leitura/ })).toHaveAttribute('href', '/leitura');
    expect(screen.getByRole('heading', { name: 'Progresso por habilidade' })).toBeInTheDocument();
    expect(screen.getByText(/Nenhum texto concluído ainda/)).toBeInTheDocument();
  });

  it('diagnóstico responde 20 questões e sugere começar do A1 sem acertos', () => {
    renderAt('/diagnostico');
    expect(screen.getByRole('heading', { name: /Diagnóstico inicial/ })).toBeInTheDocument();
    for (let i = 0; i < 20; i++) {
      const buttons = screen.getAllByRole('button').filter((b) => b.className.includes('rounded-2xl'));
      fireEvent.click(buttons[buttons.length - 1]);
    }
    expect(screen.getByText(/Você acertou/)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Começar da Seção/ })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Começar do zero' })).toBeInTheDocument();
  });

  it('módulo bloqueado continua visível e oferece teste para desbloquear', () => {
    renderAt('/trilha/a2');
    expect(screen.getByText(/Fazer prova para desbloquear o A2/)).toBeInTheDocument();
    fireEvent.click(screen.getAllByRole('button', { name: /bloqueado/ })[0]);
    expect(screen.getByRole('link', { name: /Fazer teste para desbloquear este módulo/ })).toBeInTheDocument();
  });

  it('prova de módulo mostra critérios antes de começar (20 questões, 75%, máx. 5 erros)', async () => {
    renderAt('/desbloquear-modulo/m30');
    expect(screen.getByRole('heading', { name: /Teste para desbloquear o Módulo 30/ })).toBeInTheDocument();
    expect(screen.getByText(/20 questões/)).toBeInTheDocument();
    expect(screen.getByText(/75%/)).toBeInTheDocument();
    expect(screen.getByText(/no máximo 5 erros/)).toBeInTheDocument();
    expect(screen.getByText(/Sem feedback durante a prova/)).toBeInTheDocument();
    const start = await screen.findByRole('button', { name: 'Começar a prova' });
    fireEvent.click(start);
    expect(screen.getByText(/Questão 1 de 20/)).toBeInTheDocument();
  });
});

describe('leitura graduada e projeto', () => {
  it('biblioteca lista os textos da seção com filtro', async () => {
    renderAt('/leitura?secao=A1');
    expect(await screen.findAllByText(/palavras/)).toHaveLength(8);
    expect(screen.getByText(/Concluídos: 0 de 32/)).toBeInTheDocument();
  });

  it('projeto só conclui com palavras mínimas e rubrica completa', () => {
    renderAt('/projeto/a1');
    expect(screen.getByRole('heading', { name: /Apresente-se e conte sua rotina/ })).toBeInTheDocument();
    const finish = screen.getByRole('button', { name: /Para concluir/ });
    expect(finish).toBeDisabled();
    fireEvent.change(screen.getByPlaceholderText(/Write in English/), {
      target: { value: Array(65).fill('word').join(' ') },
    });
    for (const box of screen.getAllByRole('checkbox')) fireEvent.click(box);
    const enabled = screen.getByRole('button', { name: /Concluir projeto/ });
    expect(enabled).toBeEnabled();
    fireEvent.click(enabled);
    expect(screen.getByText(/Projeto registrado no seu progresso/)).toBeInTheDocument();
  });
});
