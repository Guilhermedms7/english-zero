import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import App from './App';
import { readFileSync } from 'node:fs';
import indexHtml from '../index.html?raw';

// ?raw de CSS volta vazio no Vitest; lê o arquivo direto.
const indexCss = readFileSync(`${process.cwd()}/src/index.css`, 'utf8');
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

describe('topo mobile', () => {
  it('marca e pílulas não encolhem nem quebram; rótulos por extenso só do sm para cima', () => {
    render(
      <MemoryRouter>
        <ProgressProvider>
          <App />
        </ProgressProvider>
      </MemoryRouter>,
    );
    const header = screen.getByRole('banner');
    // Marca: link e nome travados (sem quebra do "english-zero").
    const brand = within(header).getByRole('link', { name: /english-zero — início/ });
    expect(brand.className).toContain('shrink-0');
    expect(brand.querySelector('.whitespace-nowrap')?.textContent).toContain('english-');
    // As três pílulas (ofensiva, XP, meta) ficam numa linha só.
    const pills = header.querySelectorAll('.ez-pill');
    expect(pills).toHaveLength(3);
    expect(within(header).getByRole('group', { name: /Ofensiva de 0 dias, 0 XP, meta de hoje 0 de 50 XP/ })).toBeInTheDocument();
    // No celular é ícone + número: "dias"/"XP" ocultos até o sm.
    for (const label of [within(header).getByText('dias'), ...within(header).getAllByText('XP')]) {
      expect(label.className).toContain('hidden');
      expect(label.className).toContain('sm:inline');
    }
    // A classe da pílula garante o comportamento em qualquer largura.
    expect(indexCss).toMatch(/\.ez-pill \{[^}]*shrink-0[^}]*whitespace-nowrap/);
    expect(indexCss).toContain('env(safe-area-inset-bottom)');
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
