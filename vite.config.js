import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { visualizer } from 'rollup-plugin-visualizer';

/**
 * vite build                  -> dist/          normal production build
 * vite build --mode profile   -> dist-profile/  production build with React <Profiler> enabled
 * vite build --mode analyze   -> dist/ + docs/performance/bundle.html (treemap)
 */
export default defineConfig(({ mode }) => ({
  plugins: [
    react(),
    mode === 'analyze' && visualizer({ filename: 'docs/performance/bundle.html', gzipSize: true }),
  ],
  resolve: mode === 'profile' ? { alias: [{ find: /^react-dom$/, replacement: 'react-dom/profiling' }] } : {},
  build: { outDir: mode === 'profile' ? 'dist-profile' : 'dist' },
  test: { environment: 'node' },
}));
