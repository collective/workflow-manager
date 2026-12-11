import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'vite';

/**
 * The Vite configuration of the Storybook, instead of the app's
 * `vite.config.ts`: the app's plugins build a React Router app, which a
 * Storybook isn't.
 */
export default defineConfig({
  plugins: [tailwindcss()],
  resolve: {
    // The packages in `../packages` don't install Storybook: this app does,
    // and its Storybook builds their stories. The core package is shared with
    // the Volto app, so its `node_modules` holds the React of the last app
    // installed: always use the React of this app, as the app's
    // `vite.config.ts` does.
    dedupe: ['react', 'react-dom', 'storybook', '@storybook/addon-docs'],
  },
});
