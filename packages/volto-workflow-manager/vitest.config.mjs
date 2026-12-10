import { defineConfig } from 'vitest/config';
import voltoVitestConfig from '@plone/volto/vitest.config.mjs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const addonAlias = {
  '@plone/volto': path.resolve(__dirname, '../../volto/core/packages/volto/src'),
};

// This package lives in `packages/`, outside the Volto app in `volto/`, so Vite
// finds no workspace above it and serves only this package's files. Allow the
// whole repository: the Volto app, with Volto in `volto/core`, and its
// `node_modules`.
const server = {
  fs: {
    allow: [path.resolve(__dirname, '../..')],
  },
};

// Volto's configuration runs its tests as `test.projects`, which do not
// inherit the root `server` and `resolve`: give them to each project.
const projects = (voltoVitestConfig.test?.projects ?? []).map((project) => ({
  ...project,
  server,
  resolve: {
    ...project.resolve,
    alias: {
      ...(project.resolve?.alias ?? {}),
      ...addonAlias,
    },
  },
  test: {
    ...project.test,
    // React Spectrum imports its stylesheets, which Node cannot load: let Vite
    // transform the packages, as the component tests need them.
    server: {
      deps: {
        inline: [/@react-spectrum/, /@adobe\/react-spectrum/],
      },
    },
    css: true,
  },
}));

export default defineConfig({
  ...voltoVitestConfig,
  server,
  resolve: {
    ...voltoVitestConfig.resolve,
    alias: {
      ...(voltoVitestConfig.resolve?.alias ?? {}),
      ...addonAlias,
    },
  },
  test: {
    ...voltoVitestConfig.test,
    projects,
  },
});
