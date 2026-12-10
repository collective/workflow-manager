import type { StorybookConfig } from '@storybook/react-vite';
import remarkGfm from 'remark-gfm';

/**
 * The Storybook of the Aurora frontend. It shows the stories of the Aurora
 * add-on, which use the Quanta components and React 19. The Volto add-on has
 * its own Storybook, in the Volto app, which builds with Volto's webpack
 * configuration and React 18.
 */
const config: StorybookConfig = {
  stories: [
    {
      directory: '../../packages/aurora-workflow-manager/components',
      files: '**/*.stories.@(ts|tsx)',
      titlePrefix: 'Aurora add-on',
    },
  ],
  // The logo of `manager.ts`
  staticDirs: ['../public'],
  addons: [
    {
      name: '@storybook/addon-docs',
      options: {
        mdxPluginOptions: { mdxCompileOptions: { remarkPlugins: [remarkGfm] } },
      },
    },
    '@storybook/addon-a11y',
  ],
  framework: {
    name: '@storybook/react-vite',
    options: {
      builder: { viteConfigPath: '.storybook/vite.config.ts' },
    },
  },
};

export default config;
