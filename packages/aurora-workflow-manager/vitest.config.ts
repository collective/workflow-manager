import { defineConfig } from 'vitest/config';

export default defineConfig({
  resolve: {
    // `videos-core` is shared with the Volto app, and its `node_modules`
    // holds the React of the last app installed. Use the React of this one.
    dedupe: ['react', 'react-dom'],
  },
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: './setupTesting.ts',
    exclude: ['**/node_modules/**'],
  },
});
