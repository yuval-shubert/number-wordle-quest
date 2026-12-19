import { defineConfig } from 'vite';

// Development and other hosts keep the root URL; Pages uses the repository path.
export default defineConfig(({ mode }) => ({
  base: mode === 'github-pages' ? '/number-wordle-quest/' : '/',
}));
