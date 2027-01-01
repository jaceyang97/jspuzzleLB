/// <reference types="vitest/config" />
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  test: {
    dir: 'src',
    environment: 'jsdom',
    globals: true,
    mockReset: true,
    fakeTimers: { toNotFake: ['performance'] },
    setupFiles: ['./tests/browserSetup.js'],
  },
  server: { port: Number(process.env.PORT) || 3000 },
  build: { outDir: 'build' },
});
