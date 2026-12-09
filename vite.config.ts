import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [sveltekit()],
  server: {
    // Autorise les hôtes d'aperçu (sandbox) en développement local.
    allowedHosts: ['.e2b.app', 'localhost'],
    host: '0.0.0.0',
    port: 5173
  },
  preview: {
    allowedHosts: ['.e2b.app', 'localhost'],
    host: '0.0.0.0',
    port: 4173
  }
});
