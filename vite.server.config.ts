import { defineConfig } from 'vite';
export default defineConfig({
  build: { ssr: 'server/start.ts', outDir: 'dist-server', emptyOutDir: true, minify: false, copyPublicDir: false,
    rolldownOptions: { output: { entryFileNames: 'start.mjs' } },
  },
});
