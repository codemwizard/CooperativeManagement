import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

const demoControlsEnabled = process.env.VITE_DEMO === 'true'
  && process.env.RUNTIME_PROFILE === 'demo'
  && process.env.APP_ENV === 'development'
  && process.env.DATA_MODE === 'test'
  && process.env.SYNTHETIC_ONLY === 'true';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5174,
    proxy: {
      '/auth': { target: process.env.VITE_AUTH_API_TARGET ?? 'http://127.0.0.1:3000', changeOrigin: false },
      '/demo': { target: process.env.VITE_AUTH_API_TARGET ?? 'http://127.0.0.1:3000', changeOrigin: false },
      '^/workspace/context$': { target: process.env.VITE_AUTH_API_TARGET ?? 'http://127.0.0.1:3000', changeOrigin: false },
      '/workspace/verified-findings': { target: process.env.VITE_AUTH_API_TARGET ?? 'http://127.0.0.1:3000', changeOrigin: false },
      '/workspace/institutional-findings': { target: process.env.VITE_AUTH_API_TARGET ?? 'http://127.0.0.1:3000', changeOrigin: false },
      '/privacy': { target: process.env.VITE_AUTH_API_TARGET ?? 'http://127.0.0.1:3000', changeOrigin: false },
    },
  },
  preview: { port: 5174 },
  define: {
    // Ensure VITE_DEMO is available at build time for tree-shaking
    'import.meta.env.VITE_DEMO': JSON.stringify(demoControlsEnabled ? 'true' : 'false'),
  },
});

