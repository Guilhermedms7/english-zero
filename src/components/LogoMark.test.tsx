import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import LogoMark from './LogoMark';

afterEach(() => cleanup());

describe('LogoMark', () => {
  it('duas instâncias (sidebar + topo mobile) têm gradientes com ids únicos', () => {
    // Com id repetido, o traço do topo mobile referenciava o gradiente da
    // sidebar oculta (display:none) e o monograma sumia no celular,
    // sobrando só o pontinho do centro do 0.
    const { container } = render(
      <>
        <LogoMark />
        <LogoMark size={36} />
      </>,
    );
    const gradients = [...container.querySelectorAll('linearGradient')];
    expect(gradients).toHaveLength(2);
    const ids = gradients.map((g) => g.id);
    expect(new Set(ids).size).toBe(2);
    // Cada traço aponta para o gradiente da própria instância.
    const strokes = [...container.querySelectorAll('g[stroke]')].map((g) => g.getAttribute('stroke'));
    expect(strokes).toEqual(ids.map((id) => `url(#${id})`));
    // O desenho completo está presente nas duas: corpo do e, traço e 0.
    expect(container.querySelectorAll('ellipse')).toHaveLength(2);
    expect(container.querySelectorAll('circle')).toHaveLength(2);
  });
});
