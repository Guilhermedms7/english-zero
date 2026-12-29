import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import App from './App';
import indexHtml from '../index.html?raw';
import { ProgressProvider } from './context/ProgressContext';

beforeEach(() => localStorage.clear());
afterEach(() => cleanup());

describe('sidebar e navegação', () => {
  it('sidebar lista todas as ferramentas e Configurações abre as configurações', async () => {
    render(
      <MemoryRouter>
        <ProgressProvider>
          <App />
        </ProgressProvider>
      </MemoryRouter>,
    );
    for (const label of ['Trilha', 'Alfabeto', 'Flashcards', 'Vocabulário', 'Gramática', 'Sons', 'Leitura', 'Simulados', 'Diagnóstico', 'Configurações']) {
      expect(screen.getAllByRole('link', { name: new RegExp(label.replace('.', '\\.')) }).length).toBeGreaterThan(0);
    }
    fireEvent.click(screen.getAllByRole('link', { name: /Configurações/ })[0]);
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
