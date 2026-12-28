import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// GitHub Pages project site: https://amirx011.github.io/Root-Store/
export default defineConfig({
  base: '/Root-Store/',
  plugins: [react()],
  build: {
    target: 'es2022',
  },
});
