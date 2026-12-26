import { defineConfig } from 'vite';
import { fileURLToPath } from 'node:url';

// "npm run demo" swaps Firebase for a pretend database, so the site can be tried without an account.
export default defineConfig(({ mode }) => ({
  resolve: { alias: { '#db': fileURLToPath(new URL(mode === 'demo' ? './src/db.demo.js' : './src/db.js', import.meta.url)) } },
  build: { chunkSizeWarningLimit: 900, rollupOptions: { input: ['index.html', 'privacy.html'] } },
}));
