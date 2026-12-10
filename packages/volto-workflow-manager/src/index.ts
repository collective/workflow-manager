import type { ConfigType } from '@plone/registry';
import WorkflowControlPanel from './components/Controlpanel/WorkflowPanel';
import workflowSVG from './icons/workflow.svg';
import { workflow, state, transition } from './reducers';
import './theme/main.scss';

const applyConfig = (config: ConfigType) => {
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
    workflowmanager: workflowSVG,
  };

  config.addonRoutes = [
    ...config.addonRoutes,
    {
      path: '/controlpanel/workflowmanager',
      exact: true,
      component: WorkflowControlPanel,
    },
  ];
  config.addonReducers = {
    ...config.addonReducers,
    workflow,
    state,
    transition,
  };

  return config;
};

export default applyConfig;
