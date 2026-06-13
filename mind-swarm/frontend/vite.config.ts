import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath, URL } from 'node:url';

// The on-device app bundles the pure-TypeScript reasoning core directly from
// ../backend/src (no HTTP, no server). `@core` resolves to that source tree.
export default defineConfig({
    plugins: [react()],
    resolve: {
        alias: {
            '@core': fileURLToPath(new URL('../backend/src', import.meta.url))
        }
    },
    server: { port: 5173 },
    build: {
        target: 'es2022',
        outDir: 'dist'
    }
});
