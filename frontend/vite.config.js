import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'node:path';

export default defineConfig(({ command, mode }) => {
  if (command === 'build' && (mode === 'vercel' || process.env.VERCEL === '1')) {
    const env = loadEnv(mode, process.cwd(), 'VITE_');
    const mockMode = process.env.VITE_USE_MOCK || env.VITE_USE_MOCK;
    if (mockMode && mockMode !== 'false') {
      throw new Error('Set VITE_USE_MOCK=false for Vercel.');
    }
    const url = process.env.VITE_API_URL || env.VITE_API_URL;
    const message = 'Set VITE_API_URL to the public HTTPS Render URL, optionally ending in /api/v1.';
    if (!URL.canParse(url)) throw new Error(message);
    const api = new URL(url);
    if (api.protocol !== 'https:' || api.username || api.password || api.search || api.hash ||
        !['', '/api/v1'].includes(api.pathname.replace(/\/+$/, '')) ||
        /(^|\.)localhost$|^127\.|^0\.0\.0\.0$|^\[::1\]$/.test(api.hostname)) {
      throw new Error(message);
    }
  }

  return {
    plugins: [react()],
    resolve: { alias: { '@': path.resolve(__dirname, './src') } },
  };
});
