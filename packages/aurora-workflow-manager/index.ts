import type { ConfigType } from '@plone/registry';
import installRoutes from './config/routes';
import installServer from './config/server';
import installSettings from './config/settings';

/**
 * Plone Aurora add-on for the Workflow Manager of `collective.workflowmanager`:
 * the control panel on the site setup page, its page, and the resource route
 * its screens call. The screens are the ones of the Volto add-on, in Quanta
 * components. List it after `@plone/cmsui`.
 */
export default function install(config: ConfigType) {
  installSettings(config);
  installRoutes(config);
  installServer(config);

  return config;
}
