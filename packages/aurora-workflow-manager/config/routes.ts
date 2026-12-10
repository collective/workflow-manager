import type { ConfigType } from '@plone/registry';

/**
 * The control panel page, `/@@controlpanel/workflowmanager`, rendered inside
 * the layout of `@plone/cmsui` (its own layout id, as the layout is shared),
 * and the resource route that the page calls for its data.
 */
export default function install(config: ConfigType) {
  config.registerRoute({
    type: 'layout',
    file: '@plone/cmsui/routes/layout.tsx',
    options: { id: 'workflow-manager-controlpanel-layout' },
    children: [
      {
        type: 'route',
        path: '@@controlpanel/workflowmanager',
        file: '@plone-collective/aurora-workflow-manager/routes/WorkflowManager.tsx',
      },
    ],
  });

  config.registerRoute({
    type: 'prefix',
    path: '@workflow-manager',
    children: [
      {
        type: 'route',
        path: '*',
        file: '@plone-collective/aurora-workflow-manager/routes/workflowManagerApi.ts',
      },
    ],
  });

  return config;
}
