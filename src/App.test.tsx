import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import App from './App';
import indexHtml from '../index.html?raw';
import { ProgressProvider } from './context/ProgressContext';

beforeEach(() => localStorage.clear());
afterEach(() => cleanup());

describe('navegação mobile', () => {
  it('menu Mais dá acesso a Configurações e aos demais destinos', async () => {
    render(
      <MemoryRouter>
        <ProgressProvider>
          <App />
        </ProgressProvider>
      </MemoryRouter>,
    );
    const more = screen.getByRole('button', { name: 'Mais destinos' });
    expect(more).toHaveAttribute('aria-expanded', 'false');
    fireEvent.click(more);
    expect(more).toHaveAttribute('aria-expanded', 'true');
    for (const label of ['Gramática', 'Sons', 'Simulados', 'Config.']) {
      expect(screen.getAllByRole('link', { name: new RegExp(label.replace('.', '\\.')) }).length).toBeGreaterThan(0);
    }
    fireEvent.click(screen.getAllByRole('link', { name: /Config\./ }).at(-1)!);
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
