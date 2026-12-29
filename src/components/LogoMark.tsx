/**
 * Monograma "e0": traço contínuo fino-médio em violeta claro — o "e"
 * minúsculo se conecta ao "0" pelo traço horizontal, um símbolo só,
 * sem fundo nem caixinha. O mesmo desenho é a base do favicon
 * (public/favicon.svg).
 */
export default function LogoMark({ size = 38 }: { size?: number }) {
  return (
    <svg width={size} height={Math.round(size * 0.67)} viewBox="0 0 72 48" fill="none"
      aria-hidden focusable="false" className="shrink-0">
      <defs>
        <linearGradient id="ez-logo-gradient" x1="4" y1="8" x2="68" y2="42" gradientUnits="userSpaceOnUse">
          <stop stopColor="#c4b5fd" />
          <stop offset="1" stopColor="#818cf8" />
        </linearGradient>
      </defs>
      <g stroke="url(#ez-logo-gradient)" strokeWidth="4" strokeLinecap="round">
        {/* corpo do e, aberto embaixo à direita */}
        <path d="M30.5 18.5C27 12 18 10.5 12.5 15C6.5 20 6 30 11 36C16 42 25 42.5 30 37" />
        {/* traço do e atravessando até dentro do 0: é a conexão do símbolo */}
        <path d="M6 25H42" />
        {/* 0 */}
        <ellipse cx="52" cy="24" rx="13" ry="17" />
      </g>
    </svg>
  );
}
