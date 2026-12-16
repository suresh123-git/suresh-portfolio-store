import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// base './' so the built files load from the app bundle inside Capacitor.
export default defineConfig({
  base: './',
  plugins: [react()],
  build: { outDir: 'dist', chunkSizeWarningLimit: 1500 },
});
