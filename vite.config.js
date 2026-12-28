import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// GitHub Pages project site: https://amirx011.github.io/root-hub/
export default defineConfig({
  base: '/root-hub/',
  plugins: [react()],
  build: {
    target: 'es2022',
  },
});
