import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import { viteStaticCopy } from 'vite-plugin-static-copy';
import { VitePWA } from 'vite-plugin-pwa';
import { fileURLToPath } from 'node:url';

const abs = (p: string) => fileURLToPath(new URL(p, import.meta.url));

export default defineConfig({
  base: '/5-wins/',
  plugins: [
    react({ jsxRuntime: 'classic' }),
    viteStaticCopy({ targets: [{ src: 'design-system', dest: '.' }] }),
    VitePWA({
      registerType: 'autoUpdate',
      manifest: {
        name: '5-wins',
        short_name: '5-wins',
        display: 'standalone',
        start_url: '/5-wins/',
        scope: '/5-wins/',
        background_color: '#6b0a18',
        theme_color: '#6b0a18',
        icons: [
          { src: 'icon-180.png', sizes: '180x180', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
          { src: 'icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        globDirectory: 'dist',
        globPatterns: ['**/*.{js,css,html,woff2,svg,png}'],
        globIgnores: ['design-system/components/*/preview.html'],
      },
    }),
  ],
  resolve: {
    alias: {
      react: abs('./src/react.ts'),
      'react-dom/client': abs('./src/react.ts'),
    },
  },
  test: { environment: 'node' },
});
