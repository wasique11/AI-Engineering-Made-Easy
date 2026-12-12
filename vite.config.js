import { defineConfig } from 'vite';

// Dev server settings support Docker bind mounts (polling) and hot module reload on port 5173.
export default defineConfig({
  server: {
    host: '0.0.0.0',
    port: 5173,
    strictPort: true,
    watch: { usePolling: process.env.CHOKIDAR_USEPOLLING === 'true', interval: 300 },
    hmr: { clientPort: Number(process.env.HMR_CLIENT_PORT || 5173) },
  },
  build: {
    target: 'es2022',
    sourcemap: false,
    chunkSizeWarningLimit: 900,
    // Fonts are emitted as files, never inlined as data: URLs, so the strict CSP (font-src 'self') holds.
    assetsInlineLimit: file => (/\.(woff2?|ttf|otf)$/.test(file) ? false : undefined),
  },
});
