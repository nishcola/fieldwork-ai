import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import { aiDevPlugin } from './server/dev';

export default defineConfig({
  integrations: [react()],
  output: 'static',
  build: { format: 'directory' },
  vite: { plugins: [aiDevPlugin()] },
});
