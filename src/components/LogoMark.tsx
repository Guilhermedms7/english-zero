/**
 * Monograma "e0" entrelaçado: o traço horizontal do "e" atravessa e
 * conecta no "0", formando um símbolo só em índigo/violeta.
 * O mesmo desenho é a base do favicon (public/favicon.svg).
 */
export default function LogoMark({ size = 34 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" fill="none" aria-hidden focusable="false"
      className="shrink-0">
      <defs>
        <linearGradient id="ez-logo-gradient" x1="6" y1="12" x2="58" y2="52" gradientUnits="userSpaceOnUse">
          <stop stopColor="#a78bfa" />
          <stop offset="1" stopColor="#6366f1" />
        </linearGradient>
      </defs>
      <g stroke="url(#ez-logo-gradient)" strokeWidth="6" strokeLinecap="round">
        {/* corpo do e */}
        <path d="M28 21.5C24.5 16.8 18.8 14.8 14.4 17.2C8.7 20.3 7 28.2 9.2 36.4C11.5 45 18.7 49.4 25.8 46.8C28.2 45.9 30.1 44.2 31.4 42" />
        {/* traço do e, conectando no 0 */}
        <path d="M8.5 31.5H39" />
        {/* 0 */}
        <ellipse cx="45" cy="32" rx="12.5" ry="17" />
      </g>
    </svg>
  );
}
