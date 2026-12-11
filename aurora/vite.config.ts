import { reactRouter } from '@react-router/dev/vite';
import { defineConfig } from 'vite';
import { PloneAuroraVitePlugin } from '@plone/aurora/vite';

export default defineConfig({
  // `PloneAuroraVitePlugin()` goes before `reactRouter()`.
  plugins: [PloneAuroraVitePlugin(), reactRouter()],
  resolve: {
    tsconfigPaths: true,
    // `../packages/workflow-manager-core` is shared with the Volto app in `../volto`,
    // and its `node_modules` holds the React of the last app installed.
    // Always use the React of this app.
    dedupe: ['react', 'react-dom'],
  },
  server: {
    port: 3100,
    fs: {
      // The add-ons are symlinked from `../packages`, outside this app: Vite
      // serves them only when the repository is allowed, as the Volto app's
      // Storybook does.
      allow: ['..'],
    },
  },
});
