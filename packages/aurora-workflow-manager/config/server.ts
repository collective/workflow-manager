import type { ConfigType } from '@plone/registry';
import { clientEndpoints } from '../client';

/**
 * The Workflow Manager's endpoints, as a utility the Plone client of the app
 * extends with: the resource route calls them on the server.
 */
export default function install(config: ConfigType) {
  config.registerUtility({
    name: '@plone-collective/aurora-workflow-manager',
    type: 'clientEndpoints',
    method: () => clientEndpoints,
  });

  return config;
}
