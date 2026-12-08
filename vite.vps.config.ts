import { defineConfig } from 'vite';
import { tanstackStart } from '@tanstack/react-start/plugin/vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import tsConfigPaths from 'vite-tsconfig-paths';
import { nitro } from 'nitro/vite';
import { resolveBackendTarget } from './deploy/backend-target';

// Independent production stack; never reads the managed preview .env file.
export default defineConfig(() => {
  // Production stays the default; JHB_BACKEND_TARGET=poc selects only the self-hosted POC backend.
  const { url, key } = resolveBackendTarget(process.env, 'https://clivjzpotoiqfwqzwqck.supabase.co');
  const origin = process.env['SITE_ORIGIN'];
  if (origin && new URL(origin).protocol !== 'https:') throw new Error('SITE_ORIGIN must use HTTPS');
  return {
    envDir: false,
    plugins: [
      tailwindcss(),
      tsConfigPaths({ projects: ['./tsconfig.json'] }),
      tanstackStart({ server: { entry: 'server' } }),
      nitro({ preset: 'node-server' }),
      react(),
    ],
    define: {
      'import.meta.env.VITE_EXTERNAL_HOSTING': JSON.stringify('true'),
      'import.meta.env.VITE_SUPABASE_URL': JSON.stringify(url),
      'import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY': JSON.stringify(key),
      'import.meta.env.VITE_EXTERNAL_BACKEND_URL': JSON.stringify(url),
      'import.meta.env.VITE_EXTERNAL_BACKEND_PUBLISHABLE_KEY': JSON.stringify(key),
    },
    resolve: { dedupe: ['react', 'react-dom', '@tanstack/react-router', '@tanstack/react-start'] },
  };
});