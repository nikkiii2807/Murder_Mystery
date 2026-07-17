import { defineConfig } from 'vite';

// Pin the dev server to a fixed origin.
// localStorage (where all detective profiles + progress live) is scoped per
// origin — scheme + host + PORT. If Vite silently moved to a different port
// (e.g. 5173 -> 5174 because the old one was busy), the browser would treat it
// as a brand-new site and your saved progress would appear to vanish.
// strictPort makes Vite fail loudly instead of drifting, so the origin — and
// therefore your saved data — stays stable across restarts.
export default defineConfig({
  server: {
    host: 'localhost',
    port: 5173,
    strictPort: true,
    open: true,
  },
  preview: {
    host: 'localhost',
    port: 5173,
    strictPort: true,
  },
});
