import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import { viteStaticCopy } from 'vite-plugin-static-copy';
import { fileURLToPath } from 'node:url';

const abs = (p: string) => fileURLToPath(new URL(p, import.meta.url));

export default defineConfig({
  base: '/5-wins/',
  plugins: [
    react({ jsxRuntime: 'classic' }),
    viteStaticCopy({ targets: [{ src: 'design-system', dest: '.' }] }),
  ],
  resolve: {
    alias: {
      react: abs('./src/react.ts'),
      'react-dom/client': abs('./src/react.ts'),
    },
  },
  test: { environment: 'node' },
});
