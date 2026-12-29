import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Conteúdo dos módulos agrupado em um chunk por seção, baixado sob demanda
// (src/data/content.ts). Expansão lexical: 81–88 A1, 89–94 A2, 95–97 B1.
function sectionChunk(id: string): string | undefined {
  const match = id.match(/\/data\/modules\/m(\d+)\.json$/);
  if (!match) return undefined;
  const n = Number(match[1]);
  if (n <= 20 || (n >= 81 && n <= 88)) return 'conteudo-a1';
  if (n <= 40 || (n >= 89 && n <= 94)) return 'conteudo-a2';
  if (n <= 60 || n >= 95) return 'conteudo-b1';
  return 'conteudo-b2';
}

export default defineConfig({
  plugins: [react()],
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          // Manifesto de áudio já vem dividido em 8 arquivos sob demanda;
          // agrupar aqui desfaria a divisão.
          return sectionChunk(id)
            ?? (id.includes('node_modules') ? 'vendor' : undefined);
        },
      },
    },
  },
});
