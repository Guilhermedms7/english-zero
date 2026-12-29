import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import App from './App';
import indexHtml from '../index.html?raw';
import { ProgressProvider } from './context/ProgressContext';

beforeEach(() => localStorage.clear());
afterEach(() => cleanup());

describe('menu de quatro itens', () => {
  it('Praticar e Consultar agrupam os destinos e Ajustes abre as configurações', async () => {
    render(
      <MemoryRouter>
        <ProgressProvider>
          <App />
        </ProgressProvider>
      </MemoryRouter>,
    );
    for (const label of ['Estudar', 'Praticar', 'Consultar', 'Ajustes']) {
      expect(screen.getAllByText(label).length).toBeGreaterThan(0);
    }
    const praticar = screen.getAllByRole('button', { name: /Praticar/ })[0];
    expect(praticar).toHaveAttribute('aria-expanded', 'false');
    fireEvent.click(praticar);
    expect(praticar).toHaveAttribute('aria-expanded', 'true');
    for (const label of ['Flashcards', 'Leitura e escuta', 'Simulados', 'Diagnóstico']) {
      expect(screen.getAllByRole('menuitem', { name: label }).length).toBeGreaterThan(0);
    }
    fireEvent.click(screen.getAllByRole('button', { name: /Consultar/ })[0]);
    for (const label of ['Alfabeto', 'Sons', 'Vocabulário', 'Gramática']) {
      expect(screen.getAllByRole('menuitem', { name: label }).length).toBeGreaterThan(0);
    }
    fireEvent.click(screen.getAllByRole('link', { name: /Ajustes/ })[0]);
    expect(await screen.findByRole('heading', { name: 'Configurações' })).toBeInTheDocument();
  });
});

describe('título da página', () => {
  it('reflete o curso até o B2, com números atuais', () => {
    expect(indexHtml).toContain('<title>english-zero — inglês do zero ao B2</title>');
    expect(indexHtml).toContain('97 módulos');
    expect(indexHtml).toContain('3.098 palavras');
    expect(indexHtml).not.toContain('ao A2');
  });
});
