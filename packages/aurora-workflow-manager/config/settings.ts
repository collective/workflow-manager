import type { ConfigType } from '@plone/registry';
import WorkflowSVG from '../icons/workflow.svg?react';

/**
 * The control panel of the Workflow Manager on the site setup page, under the
 * `Add-on Configuration` group, with its icon. The Volto add-on lists the same
 * control panel at `/controlpanel/workflowmanager`.
 */
export default function install(config: ConfigType) {
  config.settings.controlpanels = [
    ...(config.settings.controlpanels || []),
    {
      '@id': '/workflowmanager',
      group: 'Add-on Configuration',
      title: 'Workflow Manager',
    },
  ];

  config.settings.controlPanelsIcons = {
    ...config.settings.controlPanelsIcons,
    workflowmanager: WorkflowSVG,
  };

  return config;
}
