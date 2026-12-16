import { defineConfig } from 'vite';

// base: './' rende tutti i percorsi relativi.
// Così il sito funziona su GitHub Pages qualunque sia il nome del repository
// (https://<utente>.github.io/<nome-repo>/) senza doverlo scrivere qui.
export default defineConfig({
  base: './',
  build: {
    outDir: 'dist',
  },
});
