import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import App from './App';
import { ProgressProvider } from './context/ProgressContext';

beforeEach(() => localStorage.clear());
afterEach(() => cleanup());

describe('navegação mobile', () => {
  it('menu Mais dá acesso a Configurações e aos demais destinos', () => {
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
    expect(screen.getByRole('heading', { name: 'Configurações' })).toBeInTheDocument();
  });
});
