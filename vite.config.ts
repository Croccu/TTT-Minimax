import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

// Share React/Vite build settings with Vitest's browser-like test environment.
export default defineConfig({
  base: './',
  plugins: [react()],
  test: {
    environment: 'jsdom',
    setupFiles: ['./tests/setup.ts'],
    include: ['tests/**/*.test.{ts,tsx}'],
    restoreMocks: true,
  },
});
