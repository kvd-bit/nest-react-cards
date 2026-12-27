import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  resolve: {
    tsconfigPaths: true,
    alias: [
      {
        find: /^.+\.svg$/,
        replacement: fileURLToPath(new URL('test/icon.tsx', import.meta.url)),
      },
    ],
  },
  test: {
    environment: 'jsdom',
    setupFiles: 'test/setup.ts',
  },
});
