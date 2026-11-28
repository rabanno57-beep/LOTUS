import { defineConfig } from 'vite';

// base: './' permite publicar la carpeta dist/ en itch.io o GitHub Pages sin cambiar rutas.
export default defineConfig({
  base: './',
  server: { port: 5173, open: false },
  build: { assetsInlineLimit: 0, chunkSizeWarningLimit: 2000 },
});
