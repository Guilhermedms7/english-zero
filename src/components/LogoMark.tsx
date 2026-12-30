import { useId } from 'react';

/**
 * Monograma "e0" em caixinha arredondada índigo translúcida com glow:
 * traço contínuo em #A5B4FC → #818CF8 → #6366F1 e pontinho #C7D2FE
 * no centro do 0. O mesmo desenho é a base do favicon
 * (public/favicon.svg).
 *
 * O id do gradiente é único por instância: a página monta dois LogoMark
 * (sidebar desktop + topo mobile) e, com id repetido, o traço do mobile
 * referenciava o gradiente da sidebar oculta (display:none) e sumia no
 * celular, sobrando só o pontinho.
 */
export default function LogoMark({ size = 40 }: { size?: number }) {
  const gradientId = `ez-logo-gradient-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`;
  return (
    <span
      aria-hidden
      className="inline-flex shrink-0 items-center justify-center rounded-xl border border-indigo-400/30 bg-indigo-500/15 shadow-[0_0_18px_rgb(99_102_241/0.35)]"
      style={{ width: size, height: size }}
    >
      <svg width={Math.round(size * 0.78)} height={Math.round(size * 0.52)} viewBox="0 0 72 48" fill="none" focusable="false">
        <defs>
          <linearGradient id={gradientId} x1="4" y1="8" x2="68" y2="42" gradientUnits="userSpaceOnUse">
            <stop stopColor="#a5b4fc" />
            <stop offset="0.55" stopColor="#818cf8" />
            <stop offset="1" stopColor="#6366f1" />
          </linearGradient>
        </defs>
        <g stroke={`url(#${gradientId})`} strokeWidth="4.5" strokeLinecap="round">
          {/* corpo do e, aberto embaixo à direita */}
          <path d="M30.5 18.5C27 12 18 10.5 12.5 15C6.5 20 6 30 11 36C16 42 25 42.5 30 37" />
          {/* traço do e atravessando até dentro do 0: é a conexão do símbolo */}
          <path d="M6 25H42" />
          {/* 0 */}
          <ellipse cx="52" cy="24" rx="13" ry="17" />
        </g>
        <circle cx="52" cy="24" r="3" fill="#c7d2fe" />
      </svg>
    </span>
  );
}
